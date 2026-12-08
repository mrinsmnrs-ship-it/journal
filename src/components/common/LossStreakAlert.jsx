// Peringatan kecil dari atas header setelah 5 loss beruntun. Tidak bisa ditutup.
// Berakhir account.alertDays hari dihitung dari tanggal loss terakhir.
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { useTheme, SANS } from "../../theme/tokens.js";
import { computeLossStreak } from "../../utils/stats.js";
import { parseISO } from "../../utils/date.js";

export default function LossStreakAlert({ trades, account }) {
  const C = useTheme();
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const { alert } = computeLossStreak(trades);
  if (!alert) return null;
  const end = parseISO(alert.date);
  end.setDate(end.getDate() + (account.alertDays || 3));
  const left = Math.floor((end.getTime() - now) / 1000);
  if (left <= 0) return null;

  const pad = (n) => String(n).padStart(2, "0");
  const timer = `${Math.floor(left / 86400)}d ${pad(Math.floor(left / 3600) % 24)}:${pad(Math.floor(left / 60) % 60)}:${pad(left % 60)}`;

  return (
    <motion.div
      role="alert"
      initial={{ y: "-100%", x: "-50%" }}
      animate={{ y: 0, x: "-50%" }}
      style={{
        position: "fixed", top: 0, left: "50%", zIndex: 50, whiteSpace: "nowrap", textAlign: "center",
        padding: "calc(5px + env(safe-area-inset-top, 0px)) 12px 6px", borderRadius: "0 0 8px 8px",
        background: C.popupDangerRed, color: "#fff", fontFamily: SANS, fontSize: 11, lineHeight: 1.4,
        boxShadow: C.shadowPopover, pointerEvents: "none",
      }}
    >
      <div style={{ fontWeight: 700 }}>{alert.count} losses in a row. Stop and review.</div>
      <div style={{ fontVariantNumeric: "tabular-nums" }}>{timer}</div>
    </motion.div>
  );
}
