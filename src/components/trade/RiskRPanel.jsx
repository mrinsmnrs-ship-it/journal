// ============================================================================
// components/trade/RiskRPanel.jsx
// -----------------------------------------------------------------------------
// Panel "Risk (%)" dan "R Actual" di form Log Trade. Tiap baris pakai
// ScrubField: geser kiri/kanan untuk ubah nilai, ketuk untuk ketik manual.
// Value disimpan di form sebagai string (sama seperti sebelumnya).
// ============================================================================
import { useTheme, SANS, LABEL_FONT } from "../../theme/tokens.js";
import ScrubField from "../ScrubField.jsx";
import "./controls.css";

// Satuan angka & batas tiap field. Ubah di sini kalau mau ganti range.
//  - step       : kelipatan per geser (juga menentukan jumlah desimal)
//  - sensitivity: berapa px geser untuk 1 step (makin besar = makin lambat)
const R_FIELDS = [
  { key: "riskPct", label: "Risk (%)", chip: "", suffix: "%", step: 0.05, min: 0, max: 20, sensitivity: 3 },
  { key: "rActual", label: "R-Multiple", chip: "", suffix: "R", step: 0.1, min: -10, max: 10, sensitivity: 3 },
];

export default function RiskRPanel({ form, updateForm }) {
  const C = useTheme();

  return (
    <div style={{ marginBottom: 22 }}>
      {R_FIELDS.map(({ key, label, chip, suffix, step, min, max, sensitivity }) => {
        const raw = form[key];
        const numeric = raw === "" || raw === undefined || raw === null || isNaN(Number(raw)) ? 0 : Number(raw);
        return (
          <div key={key} style={{
            width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center",
            justifyContent: "space-between", gap: 12, padding: "14px 0",
            borderBottom: `1px solid ${C.line}`,
          }}>
            <span style={{
              fontFamily: LABEL_FONT, fontSize: 16, fontWeight: 600, letterSpacing: "0.01em",
              color: C.muted, flexShrink: 0,
            }}>{label}</span>
            {/* ScrubField mewarisi warna teks dari parent (currentColor) */}
            <span className="ctl-wrap" style={{ color: C.inputText, fontFamily: SANS }}>
              <ScrubField
                label={chip}
                suffix={suffix}
                value={numeric}
                min={min}
                max={max}
                step={step}
                sensitivity={sensitivity}
                accent={C.ink}
                chipColor="#1c1c1c"
                onChange={(v) => updateForm(key, String(v))}
              />
            </span>
          </div>
        );
      })}
    </div>
  );
}
