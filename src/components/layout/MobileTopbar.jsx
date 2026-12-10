// src/components/layout/MobileTopbar.jsx
import React from "react";

// Reset dan logout sekarang ada di dalam menu (BubbleMenu), jadi topbar cuma berisi tombol menu.
export default function MobileTopbar({ menu }) {
  return (
    <div className="mobile-topbar">
      <span />
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {menu}
      </div>
    </div>
  );
}
