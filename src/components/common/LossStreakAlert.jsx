// Peringatan merah mengambang setelah 5 loss beruntun. Tidak bisa ditutup.
// Tampil selama account.alertDays hari, dihitung dari tanggal loss terakhir.
import { useState, useEffect } from "react";
import { useTheme, SANS } from "../../theme/tokens.js";
import { computeLossStreak } from "../../utils/stats.js";
import { parseISO, todayISO } from "../../utils/date.js";

export default function LossStreakAlert({ trades, account }) {
  const C = useTheme();
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((n) => n + 1), 60000);
    return () => clearInterval(id);
  }, []);

  const { alert } = computeLossStreak(trades);
  if (!alert) return null;
  const days = account.alertDays || 3;
  const passed = Math.round((parseISO(todayISO()) - parseISO(alert.date)) / 86400000);
  if (passed >= days) return null;

  return (
    <div role="alert" style={{
      position: "fixed", top: "calc(70px + env(safe-area-inset-top, 0px))", right: 12, zIndex: 50,
      maxWidth: 300, padding: "12px 14px", background: C.popupDangerRed, color: "#fff",
      fontFamily: SANS, fontSize: 13, lineHeight: 1.45, boxShadow: C.shadowPopover, pointerEvents: "none",
    }}>
      <div style={{ fontWeight: 700 }}>Losing streak {alert.count}x</div>
      <div>{account.name}: stop dulu dan evaluasi. Sisa {days - passed} hari.</div>
    </div>
  );
}
