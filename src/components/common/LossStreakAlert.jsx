// Notif kecil dari atas header, tidak bisa ditutup.
// Merah: 5 loss beruntun, berlaku 7 hari dari loss terakhir.
// Biru: profit bulan berjalan (risk % x R) pernah mencapai 10%, sampai tanggal 1 bulan depan.
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useTheme, SANS } from "../../theme/tokens.js";
import { computeLossStreak } from "../../utils/stats.js";
import { parseISO } from "../../utils/date.js";

export default function LossStreakAlert({ trades }) {
  const C = useTheme();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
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
  let profit = 0;
  let targetHit = false;
  trades
    .filter((t) => t.date.startsWith(month))
    .sort((x, y) => x.date.localeCompare(y.date) || (x.createdAt || 0) - (y.createdAt || 0))
    .forEach((t) => {
      profit += (Number(t.riskPct) || 0) * t.rActual;
      if (profit >= 10 - 1e-9) targetHit = true;
    });
  const nextMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1);
  const monthLeft = Math.max(0, Math.floor((nextMonth.getTime() - now) / 1000));
  if (!left && !targetHit) return null;

  const pad = (n) => String(n).padStart(2, "0");
  const timer = (sec) => `${Math.floor(sec / 86400)}d ${pad(Math.floor(sec / 3600) % 24)}:${pad(Math.floor(sec / 60) % 60)}:${pad(sec % 60)}`;
  const box = {
    padding: "5px 12px 6px", borderRadius: "0 0 8px 8px", color: "#fff", boxShadow: C.shadowPopover,
  };

  return (
    <motion.div
      role="alert"
      initial={{ y: "-100%", x: "-50%" }}
      animate={{ y: 0, x: "-50%" }}
      style={{
        position: "fixed", top: 0, left: "50%", zIndex: 50, whiteSpace: "nowrap", textAlign: "center",
        paddingTop: "env(safe-area-inset-top, 0px)", display: "flex", flexDirection: "column",
        alignItems: "center", gap: 3, fontFamily: SANS, fontSize: 11, lineHeight: 1.4, pointerEvents: "none",
      }}
    >
      {left > 0 && (
        <div style={{ ...box, background: C.popupDangerRed }}>
          <div style={{ fontWeight: 700 }}>{alert.count} losses in a row. Stop and review.</div>
          <div style={{ fontVariantNumeric: "tabular-nums" }}>{timer(left)}</div>
        </div>
      )}
      {targetHit && (
        <div style={{ ...box, background: C.btnAccent }}>
          <div style={{ fontWeight: 700 }}>10% monthly profit reached. Consider stopping.</div>
          <div style={{ fontVariantNumeric: "tabular-nums" }}>{timer(monthLeft)}</div>
        </div>
      )}
    </motion.div>
  );
}
