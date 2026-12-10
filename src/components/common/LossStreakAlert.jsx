// Notif kecil dari atas header, tidak bisa ditutup.
// Merah: 5 loss beruntun, berlaku 7 hari dari loss terakhir.
// Oranye: 2 loss beruntun di jurnal hari ini, sampai ganti hari.
// Biru: 2 win beruntun di jurnal hari ini, sampai ganti hari.
// Biru: profit bulan berjalan (risk % x R) pernah mencapai 10%, sampai tanggal 1 bulan depan.
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useTheme, SANS } from "../../theme/tokens.js";
import { computeLossStreak } from "../../utils/stats.js";
import { parseISO } from "../../utils/date.js";
import StatusMark from "./StatusMark.jsx";

// Status ikon per jenis notif. Ikon dimulai dari "pending" lalu berubah ke status
// sebenarnya, supaya efek menggambar (putar / centang / silang) terlihat tiap notif muncul.
const ICON_STATUS = { streak: "failed", dayloss: "running", daywin: "done", target: "done", month: "pending" };

function AlertIcon({ status, color }) {
  const [shown, setShown] = useState("pending");
  useEffect(() => {
    const id = setTimeout(() => setShown(status), 280);
    return () => clearTimeout(id);
  }, [status]);
  return (
    <StatusMark
      status={shown} color={color} doneColor={color} errorColor={color}
      size={18} strokeWidth={2} strike={false}
    />
  );
}

export default function LossStreakAlert({ trades }) {
  const C = useTheme();
  const [now, setNow] = useState(Date.now());
  const [slot, setSlot] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  // Kalau ada beberapa notif, tampil satu per satu bergantian tiap 5 detik.
  useEffect(() => {
    const id = setInterval(() => setSlot((n) => n + 1), 5000);
    return () => clearInterval(id);
  }, []);

  const { alert } = computeLossStreak(trades);
  let left = 0;
  if (alert) {
    // Tanggal jurnal + jam saat disimpan, supaya timer mulai dari 7 hari penuh.
    const end = parseISO(alert.date);
    const saved = new Date(alert.createdAt || end);
    end.setHours(saved.getHours(), saved.getMinutes(), saved.getSeconds());
    end.setDate(end.getDate() + 7);
    left = Math.max(0, Math.floor((end.getTime() - now) / 1000));
  }
  // Hanya trade bulan ini, diurutkan, supaya notif tetap ada walau profit turun lagi.
  const today = new Date(now);
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  let profit = 0, monthR = 0, monthN = 0;
  let targetHit = false;
  trades
    .filter((t) => t.date.startsWith(month))
    .sort((x, y) => x.date.localeCompare(y.date) || (x.createdAt || 0) - (y.createdAt || 0))
    .forEach((t) => {
      profit += (Number(t.riskPct) || 0) * t.rActual;
      monthR += t.rActual;
      monthN += 1;
      if (profit >= 10 - 1e-9) targetHit = true;
    });
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const monthLeft = Math.max(0, Math.floor((nextMonth.getTime() - now) / 1000));
  // Hanya trade yang tanggal jurnalnya hari ini; jurnal telat sehari tidak memicu.
  const pad2 = (n) => String(n).padStart(2, "0");
  const today0 = new Date(now);
  const todayStr = `${today0.getFullYear()}-${pad2(today0.getMonth() + 1)}-${pad2(today0.getDate())}`;
  let lossRun = 0, winRun = 0, dayLoss2 = false, dayWin2 = false;
  trades
    .filter((t) => t.date === todayStr)
    .sort((x, y) => (x.createdAt || 0) - (y.createdAt || 0))
    .forEach((t) => {
      if (t.rActual < 0) { lossRun += 1; winRun = 0; }
      else if (t.rActual > 0) { winRun += 1; lossRun = 0; }
      if (lossRun >= 2) dayLoss2 = true;
      if (winRun >= 2) dayWin2 = true;
    });
  const dayLeft = Math.max(0, Math.floor((new Date(today0.getFullYear(), today0.getMonth(), today0.getDate() + 1).getTime() - now) / 1000));

  const pad = (n) => String(n).padStart(2, "0");
  const timer = (sec) => `${Math.floor(sec / 86400)}d ${pad(Math.floor(sec / 3600) % 24)}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`;
  const items = [];
  if (left > 0) items.push({ key: "streak", color: C.popupDangerRed, text: `${alert.count} losses in a row. Stop and review.`, time: timer(left) });
  if (dayLoss2) items.push({ key: "dayloss", color: "#D97706", text: "2 losses in a row today. Take a break.", time: timer(dayLeft) });
  if (dayWin2) items.push({ key: "daywin", color: C.btnAccent, text: "2 wins in a row today. Consider stopping.", time: timer(dayLeft) });
  if (targetHit) items.push({ key: "target", color: C.btnAccent, text: "10% monthly profit. Consider stopping.", time: timer(monthLeft) });
  // Selalu aktif, tanpa timer, jadi daftar notif tidak pernah kosong.
  const sign = profit > 0 ? "+" : "";
  items.push({
    key: "month", color: C.faint,
    text: `This month: ${sign}${profit.toFixed(2)}%`,
    time: `${monthN} trade${monthN === 1 ? "" : "s"} · ${monthR > 0 ? "+" : ""}${monthR.toFixed(2)}R`,
  });
  const index = slot % items.length;
  const item = items[index];

  // Kotak berukuran tetap dan memotong isinya: notif lama keluar ke atas
  // sementara notif baru masuk dari bawah, searah sehingga tidak bertabrakan.
  return (
    <motion.div
      role="alert"
      initial={{ y: "-100%" }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      style={{
        position: "absolute", top: 0, left: 12, width: 252, maxWidth: "calc(100vw - 120px)", height: 42,
        overflow: "hidden", borderRadius: "0 0 8px 8px", boxShadow: C.shadowPopover, pointerEvents: "none",
        background: "#1c1c1c", border: `1px solid ${C.line}`, borderTop: "none",
      }}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={item.key}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          style={{
            position: "absolute", inset: 0, display: "flex", alignItems: "center", gap: 10,
            padding: "0 12px", whiteSpace: "nowrap", color: C.ink, background: "#1c1c1c",
            fontFamily: SANS, fontSize: 11, lineHeight: 1.4, textAlign: "left",
          }}
        >
          <AlertIcon status={ICON_STATUS[item.key]} color={item.color} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis" }}>{item.text}</div>
            <div style={{ fontVariantNumeric: "tabular-nums", color: C.muted }}>
              {item.time}{items.length > 1 ? `  ·  ${index + 1}/${items.length}` : ""}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
