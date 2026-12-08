// src/components/layout/DesktopTopbar.jsx
import React from "react";
import { useTheme } from "../../theme/tokens.js";
import TopbarActions from "../common/TopbarActions.jsx";

export default function DesktopTopbar({ onLogout, userEmail, isLoggedIn, onOpenLogin, onSwitchAccount }) {
  const C = useTheme();
  return (
    <div className="desktop-topbar">
      <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 22, flexShrink: 0 }}>
        <span style={{ lineHeight: 1 }}>
          <span style={{ fontFamily: "'Press Start 2P', cursive", fontWeight: 400, letterSpacing: "-0.02em", color: C.ink }}>JournalSSSS</span>
        </span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
        {userEmail && (
          <span title={userEmail} style={{ fontSize: 13, color: C.faint, marginRight: 2, maxWidth: 180, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
            {userEmail}
          </span>
        )}
        <TopbarActions onSwitchAccount={onSwitchAccount} onLogout={onLogout} isLoggedIn={isLoggedIn} onOpenLogin={onOpenLogin} />
      </div>
    </div>
  );
}
