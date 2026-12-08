// src/components/layout/MobileTopbar.jsx
import React from "react";
import { useTheme } from "../../theme/tokens.js";
import TopbarActions from "../common/TopbarActions.jsx";

export default function MobileTopbar({ onLogout, isLoggedIn, onOpenLogin, onSwitchAccount }) {
  const C = useTheme();
  return (
    <div className="mobile-topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13 }}>
        <span style={{ lineHeight: 1 }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontWeight: 400, letterSpacing: "-0.02em", color: C.ink }}>JournalSSSS</span>
        </span>
      </div>
      <TopbarActions onSwitchAccount={onSwitchAccount} onLogout={onLogout} isLoggedIn={isLoggedIn} onOpenLogin={onOpenLogin} />
    </div>
  );
}
