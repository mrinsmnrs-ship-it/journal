// src/components/common/PeriodFilterBar.jsx
// Filter periode untuk Dashboard dan History: satu tombol dropdown
// (All time / This week / This month / This year / Custom range).
// Dirender sebagai saudara flex yang tidak ikut scroll, tepat di bawah
// marquee, dengan garis bawah pemisah (lihat App.jsx dan src/styles/*.js).
import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, ChevronDown, Check } from "lucide-react";
import { SANS, useTheme } from "../../theme/tokens.js";
import CustomRangeField from "./CustomRangeField.jsx";

const OPTIONS = [
  { key: "all", label: "All time" },
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
  { key: "custom", label: "Custom range" },
];

export default function PeriodFilterBar({ period, setPeriod, customRange, setCustomRange }) {
  const C = useTheme();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const away = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const esc = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const current = OPTIONS.find((o) => o.key === period) || OPTIONS[0];

  return (
    <div className="period-filter-header" style={{ background: C.bg, borderBottom: `1px solid ${C.line}`, position: "relative", zIndex: 20 }}>
      <div className="period-filter-header-inner">
        <div className="period-filter-row">
          <div ref={boxRef} style={{ position: "relative" }}>
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px",
                background: C.inputBg, border: `1px solid ${C.line}`, borderRadius: 8,
                color: C.ink, fontFamily: SANS, fontSize: 13, fontWeight: 600, cursor: "pointer",
              }}
            >
              <Calendar size={15} />
              {current.label}
              <ChevronDown size={15} style={{ color: C.muted, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s ease" }} />
            </button>
            <AnimatePresence>
              {open && (
                <motion.div
                  role="listbox"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.12 }}
                  style={{
                    position: "absolute", top: "calc(100% + 6px)", left: 0, minWidth: 190, padding: 4,
                    background: C.paper, border: `1px solid ${C.line}`, borderRadius: 8, boxShadow: C.shadowPopover,
                  }}
                >
                  {OPTIONS.map((o) => {
                    const active = period === o.key;
                    return (
                      <button
                        key={o.key}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => { setPeriod(o.key); setOpen(false); }}
                        style={{
                          width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
                          padding: "8px 10px", border: "none", borderRadius: 6, cursor: "pointer",
                          background: active ? C.clayWash : "transparent",
                          color: active ? C.ink : C.muted, fontFamily: SANS, fontSize: 13, fontWeight: 600, textAlign: "left",
                        }}
                      >
                        {o.label}
                        {active && <Check size={14} />}
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {period === "custom" && (
            <CustomRangeField
              from={customRange.from}
              to={customRange.to}
              onChangeFrom={(d) => setCustomRange((r) => ({ ...r, from: d }))}
              onChangeTo={(d) => setCustomRange((r) => ({ ...r, to: d }))}
              autoOpen
            />
          )}
        </div>
      </div>
    </div>
  );
}
