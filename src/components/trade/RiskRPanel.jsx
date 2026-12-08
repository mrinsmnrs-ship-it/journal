// ============================================================================
// components/trade/RiskRPanel.jsx
// -----------------------------------------------------------------------------
// Panel "R Actual" di form Log Trade. Tiap baris punya set
// tombol -1 / -0.1 / +0.1 / +1 sendiri untuk mengubah nilainya.
// ============================================================================
import { useTheme, SANS, LABEL_FONT } from "../../theme/tokens.js";
import { ChevronsLeft, ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";

const R_FIELDS = [
  { key: "riskPct", label: "Risk (%)", small: 0.05, big: 0.5, decimals: 2 },
  { key: "rActual", label: "R Actual", small: 0.1, big: 1, decimals: 1 },
];

// R Actual boleh negatif (rugi) tapi dibatasi -100 sampai 100
// supaya tidak salah pencet kebablasan.
const FIELD_LIMITS = {
  riskPct: { min: 0, max: 100 },
  rActual: { min: -100, max: 100 },
};

export default function RiskRPanel({ form, updateForm }) {
  const C = useTheme();

  const adjustField = (key, delta) => {
    const current = Number(form[key]) || 0;
    const { min, max } = FIELD_LIMITS[key];
    const next = Math.min(max, Math.max(min, Math.round((current + delta) * 100) / 100));
    updateForm(key, String(next));
  };

  return (
    <div style={{ marginBottom: 22 }}>
      {R_FIELDS.map(({ key, label, small, big, decimals }) => {
        const raw = form[key];
        const numeric = raw === "" || raw === undefined || raw === null || isNaN(Number(raw)) ? 0 : Number(raw);
        const arrowBtnStyle = {
          background: "transparent", border: "none", padding: 2, margin: 0,
          color: C.faint, cursor: "pointer", display: "flex", alignItems: "center",
        };
        return (
          <div key={key} style={{
            width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center",
            justifyContent: "space-between", gap: 12, padding: "14px 0",
            borderBottom: `1px solid ${C.line}`,
          }}>
            <span style={{
              fontFamily: LABEL_FONT, fontSize: 13, fontWeight: 600, letterSpacing: "0.01em",
              color: C.muted, flexShrink: 0,
            }}>{label}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 1 }}>
              <button type="button" onClick={() => adjustField(key, -big)} aria-label="Decrease more" style={arrowBtnStyle}><ChevronsLeft size={14} /></button>
              <button type="button" onClick={() => adjustField(key, -small)} aria-label="Decrease" style={arrowBtnStyle}><ChevronLeft size={14} /></button>
              <span style={{
                fontFamily: SANS, fontSize: 14, fontWeight: 600, color: C.inputText,
                minWidth: 36, textAlign: "center",
              }}>{numeric.toFixed(decimals)}</span>
              <button type="button" onClick={() => adjustField(key, small)} aria-label="Increase" style={arrowBtnStyle}><ChevronRight size={14} /></button>
              <button type="button" onClick={() => adjustField(key, big)} aria-label="Increase more" style={arrowBtnStyle}><ChevronsRight size={14} /></button>
            </span>
          </div>
        );
      })}
    </div>
  );
}
