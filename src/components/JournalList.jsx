// src/components/JournalList.jsx
import React, { useMemo } from "react";
import { Plus } from "lucide-react";
import { SANS, useTheme } from "../theme/tokens.js";
import { parseISO, startOfWeek, startOfMonth, startOfYear } from "../utils/date.js";
import TradeCard from "./TradeCard.jsx";
import RevealItem from "./RevealItem.jsx";

export default function JournalList({ trades, onDelete, onEdit, onGoLog, period, customRange }) {
  const C = useTheme();

  const filteredTrades = useMemo(() => {
    if (period === "all") return trades;
    if (period === "week") return trades.filter((t) => parseISO(t.date) >= startOfWeek(new Date()));
    if (period === "month") return trades.filter((t) => parseISO(t.date) >= startOfMonth(new Date()));
    if (period === "year") return trades.filter((t) => parseISO(t.date) >= startOfYear(new Date()));
    if (period === "custom" && customRange.from && customRange.to) {
      const from = parseISO(customRange.from);
      const to = parseISO(customRange.to);
      to.setHours(23, 59, 59, 999);
      return trades.filter((t) => { const d = parseISO(t.date); return d >= from && d <= to; });
    }
    return trades;
  }, [trades, period, customRange]);

  if (trades.length === 0) {
    return (
      <div style={{ marginTop: 30, textAlign: "center", color: C.muted }}>
        <div style={{ fontSize: 16, marginBottom: 16, fontFamily: SANS }}>No trades logged yet.</div>
        <button onClick={onGoLog} style={{
          display: "inline-flex", alignItems: "center", gap: 8, background: "transparent",
          border: `1px dashed ${C.line}`, color: C.inkSoft, borderRadius: 0, padding: "12px 20px",
          fontFamily: SANS, fontWeight: 600, fontSize: 13, cursor: "pointer",
        }}><Plus size={16} /> Log your first trade</button>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", maxWidth: "100%" }}>
      {filteredTrades.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 16, marginBottom: 16 }}>No trades logged in this period.</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, width: "100%", maxWidth: "100%" }}>
          {filteredTrades.map((t, i) => (
            <RevealItem key={t.id} index={i}>
              <TradeCard t={t} onSwipeDelete={() => onDelete(t.id)} onEdit={onEdit} />
            </RevealItem>
          ))}
        </div>
      )}
    </div>
  );
}
