// ============================================================================
// components/common/Field.jsx
// -----------------------------------------------------------------------------
// Wrapper label + kontrol untuk form Log Trade. Label kecil di pojok kiri atas,
// kontrolnya di bawahnya selebar kolom. Dipakai di dalam grid 2 kolom
// (lihat LogTradeForm.jsx), jadi tiap Field = 1 sel. Tanpa garis pembatas.
// Pakai stacked=true untuk field yang butuh satu baris penuh (mis. Notes).
// ============================================================================
import { useTheme, LABEL_FONT } from "../../theme/tokens.js";
import RevealItem from "../RevealItem.jsx";

export default function Field({ label, children, stacked = false }) {
  const C = useTheme();

  const labelStyle = {
    fontFamily: LABEL_FONT, fontSize: 10, fontWeight: 600, letterSpacing: "0.01em",
    color: C.muted, padding: "0 2px", marginBottom: 6,
  };

  if (stacked) {
    return (
      <RevealItem once>
        <div style={{ marginTop: 18 }}>
          <div style={labelStyle}>{label}</div>
          {children}
        </div>
      </RevealItem>
    );
  }

  return (
    <RevealItem once>
      <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={labelStyle}>{label}</div>
        {children}
      </div>
    </RevealItem>
  );
}
