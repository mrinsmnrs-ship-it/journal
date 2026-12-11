// ============================================================================
// components/common/Field.jsx
// -----------------------------------------------------------------------------
// Wrapper label + kontrol untuk form Log Trade. Label kecil di pojok kiri atas,
// kontrolnya di bawahnya selebar kolom. Dipakai di dalam grid 2 kolom
// (lihat LogTradeForm.jsx), jadi tiap Field = 1 sel. Tanpa garis pembatas.
// Pakai stacked=true untuk field yang butuh satu baris penuh (mis. Notes).
// ============================================================================
import { useTheme, LABEL_FONT, SANS } from "../../theme/tokens.js";
import RevealItem from "../RevealItem.jsx";

export default function Field({ label, children, stacked = false, row = false }) {
  const C = useTheme();

  // Mode baris (gaya Summary di dashboard): label tebal di kiri, isian di kanan,
  // garis tipis di bawah. Dengan stacked, label di atas dan isian selebar baris.
  if (row) {
    const rowLabel = { fontFamily: SANS, fontWeight: 700, fontSize: 13, color: C.ink, textAlign: "left" };
    return (
      <RevealItem once>
        <div
          className="log-row"
          style={{
            padding: "12px 4px", borderBottom: `1px solid ${C.lineSoft}`,
            ...(stacked
              ? {}
              : { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 36 }),
          }}
        >
          <div style={{ ...rowLabel, ...(stacked ? { marginBottom: 8 } : { flexShrink: 0 }) }}>{label}</div>
          {stacked ? children : <div style={{ minWidth: 0, display: "flex", justifyContent: "flex-end" }}>{children}</div>}
        </div>
      </RevealItem>
    );
  }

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
