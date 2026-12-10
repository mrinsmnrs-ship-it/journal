import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { loadUserData, saveUserData } from "./store";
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
import ResetModal from "./components/common/ResetModal.jsx";
import LossStreakAlert from "./components/common/LossStreakAlert.jsx";

import LogTradeForm from "./components/trade/LogTradeForm.jsx";
import JournalList from "./components/JournalList.jsx";
import Dashboard from "./components/dashboard/Dashboard.jsx";
import AnimatedContent from "./components/AnimatedContent.jsx";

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
  // Arah geser mengikuti urutan menu: ke kanan masuk dari kanan, ke kiri dari kiri.
  const [slideBack, setSlideBack] = useState(false);
  function changeTab(next) {
    if (next === tab) return;
    const order = NAV.map((n) => n.key);
    setSlideBack(order.indexOf(next) < order.indexOf(tab));
    setTab(next);
  }
  const navRefs = useRef({});
  const [navIndicator, setNavIndicator] = useState({ left: 0, width: 0 });
  const [isDesktop, setIsDesktop] = useState(
    typeof window !== "undefined" ? window.innerWidth > DESKTOP_BREAKPOINT : true
  );
  const [trades, setTrades] = useState([]);
  const [emailConfig, setEmailConfig] = useState(null);
  const [showReset, setShowReset] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [form, setForm] = useState({
    date: todayISO(), symbol: "", direction: "", reason: "",
    riskPct: "", rActual: "", rules: "", emotion: "", notes: "",
    images: [],
  });
  const [imageUploading, setImageUploading] = useState(false);
  // Satu periode untuk History dan Dashboard, jadi pilihan ikut berpindah antar halaman.
  const [period, setPeriod] = useState("all");
  const [showLogin, setShowLogin] = useState(false);
  const openLogin = () => setShowLogin(true);

  useEffect(() => {
    if (!user) {
      setTrades([]); setEmailConfig(null); setShowReset(false); setLoaded(true); return;
    }
    setLoaded(false);
    (async () => {
      const data = await loadUserData(user.uid);
      setTrades(data.trades);
      setEmailConfig(data.emailjs);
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
  const canSave = !!user && form.symbol.trim() && form.direction && form.rActual !== "";
  async function handleSave() {
    if (!user) { openLogin(); return; }
    if (!canSave) return;
    const trade = {
      id: uid(), date: form.date || todayISO(), symbol: form.symbol.trim().toUpperCase(),
      direction: form.direction, reason: form.reason.trim(),
      riskPct: form.riskPct === "" ? null : Number(form.riskPct),
      rActual: Number(form.rActual), rules: form.rules || null,
      emotion: form.emotion, notes: form.notes.trim(), createdAt: Date.now(),
      images: form.images || [],
    };
    const next = [trade, ...trades];
    setTrades(next);
    if (user) await saveUserData(user.uid, { trades: next });
    setForm({ date: todayISO(), symbol: "", direction: "", reason: "", riskPct: "", rActual: "", rules: "", emotion: "", notes: "", images: [] });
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
    const prev = trades;
    const next = trades.filter((t) => t.id !== id);
    setTrades(next);
    try {
      if (user) await saveUserData(user.uid, { trades: next });
    } catch (err) {
      console.error("Failed to delete trade:", err);
      setTrades(prev);
      alert("Failed to delete trade. Please try again (check the console for error details).");
    }
  }
  async function saveEmailConfig(config) {
    await saveUserData(user.uid, { emailjs: config });
    setEmailConfig(config);
  }
  async function resetJournal() {
    await saveUserData(user.uid, { trades: [] });
    setTrades([]);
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
  const appStyles = useMemo(() => getAppStyles(C, SANS), [C]);

  return (
    <ThemeContext.Provider value={C}>
      <div className="app-root" style={{ ...getPageBackground(C), color: C.ink, fontFamily: SANS }}>
        <style>{appStyles}</style>
        <div className="app-shell">
          {user && loaded && (
            <div style={{ position: "relative", height: 0, zIndex: 30, flexShrink: 0 }}>
              <LossStreakAlert trades={trades} />
            </div>
          )}

          <DesktopTopbar
            onSwitchAccount={() => loaded && setShowReset(true)}
            onLogout={handleLogout}
            userEmail={user?.email}
            isLoggedIn={!!user}
            onOpenLogin={openLogin}
          />

          <MobileTopbar onSwitchAccount={() => loaded && setShowReset(true)} onLogout={handleLogout} isLoggedIn={!!user} onOpenLogin={openLogin} />

          <PerfMarquee stats={stats} />


          {/* Filter periode: muncul/hilang dengan animasi hanya saat masuk atau keluar
              dari Log Trade. History <-> Dashboard tetap satu elemen, tanpa animasi. */}
          <AnimatePresence initial={false}>
            {(tab === "journal" || tab === "dashboard") && (
              <motion.div
                key="period-bar"
                style={{ flexShrink: 0, overflow: "hidden" }}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1, transitionEnd: { overflow: "visible" } }}
                exit={{ height: 0, opacity: 0, overflow: "hidden" }}
                transition={{ duration: 0.34, ease: [0.2, 0.8, 0.2, 1] }}
              >
                <motion.div
                  initial={{ y: -16, scale: 0.92 }}
                  animate={{ y: 0, scale: 1 }}
                  exit={{ y: -16, scale: 0.92, transition: { duration: 0.18, ease: "easeIn" } }}
                  transition={{ type: "spring", stiffness: 420, damping: 26 }}
                >
                  <PeriodFilterBar period={period} setPeriod={setPeriod} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="main-area" style={{ overflowX: "hidden" }}>
            <div className="main-area-inner">
              {!loaded ? (
                <LoadingScreen />
              ) : (
                // key={tab}: animasi diputar ulang setiap ganti halaman.
                <AnimatedContent
                  key={tab}
                  trigger="mount"
                  direction="horizontal"
                  reverse={slideBack}
                  distance={48}
                  scale={0.97}
                  duration={0.55}
                >
                  {tab === "journal" ? (
                    <JournalList trades={trades} onDelete={handleDelete} onGoLog={() => changeTab("log")} period={period} />
                  ) : tab === "dashboard" ? (
                    <Dashboard trades={trades} period={period} />
                  ) : (
                    <LogTradeForm form={form} updateForm={updateForm} toggleEmotion={toggleEmotion} handleSave={handleSave} canSave={canSave} onAddImages={addImages} onRemoveImage={removeImage} imageUploading={imageUploading} isLoggedIn={!!user} onRequestLogin={openLogin} />
                  )}
                </AnimatedContent>
              )}
            </div>
          </div>
        </div>

        <MobileDockNav
          items={NAV}
          activeKey={tab}
          onSelect={changeTab}
          registerItemRef={(key, el) => { navRefs.current[key] = el; }}
          indicator={navIndicator}
          accentColor={C.btnAccent}
        />

        <Footer />

        {user && (
          <ResetModal
            open={showReset}
            email={user.email} config={emailConfig} onClose={() => setShowReset(false)}
            onSaveConfig={saveEmailConfig} onReset={resetJournal}
          />
        )}

        <OrientationGuard />

        <LoginModal open={showLogin} onClose={() => setShowLogin(false)} />
      </div>
    </ThemeContext.Provider>
  );
}
