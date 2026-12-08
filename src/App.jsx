import React, { useState, useEffect, useMemo, useRef } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { loadUserData, saveUserData, DEFAULT_ACCOUNT } from "./store";
import { getAppStyles } from "./styles/index.js";

import {
  SANS, DESKTOP_BREAKPOINT, NAV,
  ThemeContext, getPageBackground, DARK,
} from "./theme/tokens.js";
import { uid, fileToCompressedDataURL } from "./utils/format.js";
import { todayISO } from "./utils/date.js";
import { computeStats } from "./utils/stats.js";

import DesktopTopbar from "./components/layout/DesktopTopbar.jsx";
import MobileTopbar from "./components/layout/MobileTopbar.jsx";
import PerfMarquee from "./components/layout/PerfMarquee.jsx";
import MobileDockNav from "./components/nav/MobileDockNav.jsx";
import PeriodFilterBar from "./components/common/PeriodFilterBar.jsx";
import Footer from "./components/layout/Footer.jsx";
import OrientationGuard from "./components/layout/OrientationGuard.jsx";
import LoginModal from "./components/common/LoginModal.jsx";
import LoadingScreen from "./components/common/LoadingScreen.jsx";
import AccountModal from "./components/common/AccountModal.jsx";
import LossStreakAlert from "./components/common/LossStreakAlert.jsx";

import LogTradeForm from "./components/trade/LogTradeForm.jsx";
import JournalList from "./components/JournalList.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";

export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    return unsub;
  }, []);
  if (user === undefined) {
    return <LoadingScreen />;
  }
  return <RJournal user={user} />;
}

function RJournal({ user }) {
  const [tab, setTab] = useState("log");
  const navRefs = useRef({});
  const [navIndicator, setNavIndicator] = useState({ left: 0, width: 0 });
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth > DESKTOP_BREAKPOINT : true
  );
  const [allTrades, setTrades] = useState([]);
  const [accounts, setAccounts] = useState([DEFAULT_ACCOUNT]);
  const [activeAccountId, setActiveAccountId] = useState("main");
  const [showAccounts, setShowAccounts] = useState(false);
  const account = accounts.find((a) => a.id === activeAccountId) || accounts[0];
  // Trade tanpa akun yang cocok ditampilkan di akun paling atas, supaya tidak tersembunyi.
  const trades = useMemo(() => {
    const ids = new Set(accounts.map((a) => a.id));
    return allTrades.filter(
      (t) => (ids.has(t.accountId) ? t.accountId : accounts[0].id) === account.id
    );
  }, [allTrades, accounts, account.id]);
  const [loaded, setLoaded] = useState(false);
  const [symbolOptions, setSymbolOptions] = useState([]);
  const [form, setForm] = useState({
    date: todayISO(), symbol: "", direction: "", reason: "",
    riskPct: "", rActual: "", rules: "", emotion: "", notes: "",
    images: [],
  });
  const [imageUploading, setImageUploading] = useState(false);
  const [dashboardPeriod, setDashboardPeriod] = useState("all");
  const [dashboardCustomRange, setDashboardCustomRange] = useState({ from: "", to: "" });
  const [journalPeriod, setJournalPeriod] = useState("all");
  const [journalCustomRange, setJournalCustomRange] = useState({ from: "", to: "" });
  const [showLogin, setShowLogin] = useState(false);
  const openLogin = () => setShowLogin(true);

  useEffect(() => {
    if (!user) {
      setTrades([]); setAccounts([DEFAULT_ACCOUNT]); setActiveAccountId("main");
      setShowAccounts(false); setLoaded(true); return;
    }
    setLoaded(false);
    (async () => {
      const data = await loadUserData(user.uid);
      setTrades(data.trades);
      setSymbolOptions(data.symbolOptions);
      setAccounts(data.accounts);
      setActiveAccountId(data.activeAccountId);
      setLoaded(true);
    })();
  }, [user]);

  useEffect(() => {
    function updateIsDesktop() {
      setIsDesktop(window.innerWidth > DESKTOP_BREAKPOINT);
    }
    updateIsDesktop();
    window.addEventListener("resize", updateIsDesktop);
    return () => window.removeEventListener("resize", updateIsDesktop);
  }, []);

  useEffect(() => {
    function setAppHeight() {
      const h = window.visualViewport ? window.visualViewport.height : window.innerHeight;
      document.documentElement.style.setProperty("--app-vh", `${h}px`);
    }
    setAppHeight();
    window.addEventListener("resize", setAppHeight);
    window.visualViewport?.addEventListener("resize", setAppHeight);
    return () => {
      window.removeEventListener("resize", setAppHeight);
      window.visualViewport?.removeEventListener("resize", setAppHeight);
    };
  }, []);

  function updateForm(key, val) { setForm((f) => ({ ...f, [key]: val })); }
  function toggleEmotion(e) {
    setForm((f) => ({ ...f, emotion: f.emotion === e ? "" : e }));
  }
  async function addSymbolOption(opt) {
    if (!opt || symbolOptions.some((o) => o.value === opt)) return;
    const next = [...symbolOptions, { value: opt, createdAt: Date.now() }];
    setSymbolOptions(next);
    if (user) await saveUserData(user.uid, { symbolOptions: next });
  }
  async function deleteSymbolOption(opt) {
    const next = symbolOptions.filter((o) => o.value !== opt);
    setSymbolOptions(next);
    if (user) await saveUserData(user.uid, { symbolOptions: next });
  }
  const canSave = !!user && form.symbol.trim() && form.direction && form.rActual !== "";
  async function handleSave() {
    if (!user) { openLogin(); return; }
    if (!canSave) return;
    const trade = {
      id: uid(), accountId: account.id, date: form.date || todayISO(), symbol: form.symbol.trim().toUpperCase(),
      direction: form.direction, reason: form.reason.trim(),
      riskPct: form.riskPct === "" ? null : Number(form.riskPct),
      rActual: Number(form.rActual), rules: form.rules || null,
      emotion: form.emotion, notes: form.notes.trim(), createdAt: Date.now(),
      images: form.images || [],
    };
    const next = [trade, ...allTrades];
    setTrades(next);
    if (user) await saveUserData(user.uid, { trades: next });
    setForm({ date: todayISO(), symbol: "", direction: "", reason: "", riskPct: "", rActual: "", rules: "", emotion: "", notes: "", images: [] });
    setTab("journal");
  }
  async function addImages(files) {
    if (!files || files.length === 0) return;
    setImageUploading(true);
    try {
      const remaining = Math.max(0, 8 - (form.images || []).length);
      const toProcess = Array.from(files).slice(0, remaining);
      const encoded = await Promise.all(toProcess.map((f) => fileToCompressedDataURL(f)));
      setForm((f) => ({ ...f, images: [...(f.images || []), ...encoded].slice(0, 8) }));
    } catch (err) {
      console.error("Failed to read image:", err);
    } finally {
      setImageUploading(false);
    }
  }
  function removeImage(index) {
    setForm((f) => ({ ...f, images: (f.images || []).filter((_, i) => i !== index) }));
  }
  async function handleDelete(id) {
    const prev = allTrades;
    const next = allTrades.filter((t) => t.id !== id);
    setTrades(next);
    try {
      if (user) await saveUserData(user.uid, { trades: next });
    } catch (err) {
      console.error("Failed to delete trade:", err);
      setTrades(prev);
      alert("Failed to delete trade. Please try again (check the console for error details).");
    }
  }
  async function selectAccount(id) {
    setActiveAccountId(id);
    setShowAccounts(false);
    await saveUserData(user.uid, { activeAccountId: id });
  }
  async function saveAccount(data) {
    const id = data.id || uid();
    const item = { ...data, id };
    const next = data.id ? accounts.map((a) => (a.id === id ? item : a)) : [...accounts, item];
    setAccounts(next);
    await saveUserData(user.uid, { accounts: next });
  }
  async function deleteAccount(id) {
    const next = accounts.filter((a) => a.id !== id);
    const active = id === activeAccountId ? "main" : activeAccountId;
    setAccounts(next);
    setActiveAccountId(active);
    await saveUserData(user.uid, { accounts: next, activeAccountId: active });
  }
  async function handleLogout() {
    await signOut(auth);
  }

  const stats = useMemo(() => computeStats(trades), [trades]);

  useEffect(() => {
    function updateNavIndicator() {
      const el = navRefs.current[tab];
      if (el) setNavIndicator({ left: el.offsetLeft, width: el.offsetWidth });
    }
    updateNavIndicator();
    window.addEventListener("resize", updateNavIndicator);
    return () => window.removeEventListener("resize", updateNavIndicator);
  }, [tab]);

  const C = DARK;

  return (
    <ThemeContext.Provider value={C}>
      <div className="app-root" style={{ ...getPageBackground(C), color: C.ink, fontFamily: SANS }}>
        <style>{getAppStyles(C, SANS)}</style>
        <div className="app-shell">
          <DesktopTopbar
            onSwitchAccount={() => loaded && setShowAccounts(true)}
            onLogout={handleLogout}
            userEmail={user?.email}
            isLoggedIn={!!user}
            onOpenLogin={openLogin}
          />

          <MobileTopbar onSwitchAccount={() => loaded && setShowAccounts(true)} onLogout={handleLogout} isLoggedIn={!!user} onOpenLogin={openLogin} />

          <PerfMarquee stats={stats} />

          {(tab === "journal" || tab === "dashboard") && (
            <PeriodFilterBar
              period={tab === "journal" ? journalPeriod : dashboardPeriod}
              setPeriod={tab === "journal" ? setJournalPeriod : setDashboardPeriod}
              customRange={tab === "journal" ? journalCustomRange : dashboardCustomRange}
              setCustomRange={tab === "journal" ? setJournalCustomRange : setDashboardCustomRange}
            />
          )}

          <div className="main-area" style={{ overflowX: "hidden" }}>
            <div className="main-area-inner">
              {!loaded ? (
                <LoadingScreen />
              ) : tab === "log" ? (
                <LogTradeForm account={account} form={form} updateForm={updateForm} toggleEmotion={toggleEmotion} handleSave={handleSave} canSave={canSave} symbolOptions={symbolOptions} onAddSymbolOption={addSymbolOption} onDeleteSymbolOption={deleteSymbolOption} onAddImages={addImages} onRemoveImage={removeImage} imageUploading={imageUploading} isLoggedIn={!!user} onRequestLogin={openLogin} />
              ) : tab === "journal" ? (
                <JournalList key={account.id} trades={trades} onDelete={handleDelete} onGoLog={() => setTab("log")} period={journalPeriod} customRange={journalCustomRange} />
              ) : tab === "dashboard" ? (
                <Dashboard key={account.id} trades={trades} period={dashboardPeriod} customRange={dashboardCustomRange} />
              ) : (
                <LogTradeForm account={account} form={form} updateForm={updateForm} toggleEmotion={toggleEmotion} handleSave={handleSave} canSave={canSave} symbolOptions={symbolOptions} onAddSymbolOption={addSymbolOption} onDeleteSymbolOption={deleteSymbolOption} onAddImages={addImages} onRemoveImage={removeImage} imageUploading={imageUploading} isLoggedIn={!!user} onRequestLogin={openLogin} />
              )}

              <Footer />
            </div>
          </div>
        </div>

        <MobileDockNav
          items={NAV}
          activeKey={tab}
          onSelect={setTab}
          registerItemRef={(key, el) => { navRefs.current[key] = el; }}
          indicator={navIndicator}
          accentColor={C.btnAccent}
        />

        {user && loaded && <LossStreakAlert trades={trades} account={account} />}

        <AccountModal
          open={showAccounts} onClose={() => setShowAccounts(false)}
          accounts={accounts} activeId={account.id} allTrades={allTrades}
          onSelect={selectAccount} onSave={saveAccount} onDelete={deleteAccount}
        />

        <OrientationGuard />

        <LoginModal open={showLogin} onClose={() => setShowLogin(false)} />
      </div>
    </ThemeContext.Provider>
  );
}
