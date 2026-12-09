// src/components/nav/MobileDockNav.jsx
// Bottom nav (mobile): segmented control RubberSegment yang sama dengan
// tombol Symbol / Direction dan filter All / Week / Month / Year.
// Geser atau ketuk untuk pindah tab. Tidak ada garis indikator biru lagi.
// Props registerItemRef / indicator / accentColor sengaja diabaikan supaya
// App.jsx tidak perlu diubah.
import React from "react";
import { SANS, useTheme } from "../../theme/tokens.js";
import RubberSegment from "../RubberSegment.jsx";

export default function MobileDockNav({ items, activeKey, onSelect }) {
  const C = useTheme();
  return (
    <div className="bottom-nav" style={{ alignItems: "center", fontFamily: SANS }}>
      <RubberSegment
        items={items.map((n) => ({ value: n.key, label: n.label }))}
        value={activeKey}
        onChange={(v) => onSelect(v)}
        size="md"
        trackColor="#1c1c1c"
        thumbColor={C.ink}
        textColor={C.ink}
        activeTextColor={C.bg}
        aria-label="Navigasi"
      />
    </div>
  );
}
