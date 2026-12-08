// src/components/layout/DesktopTopbar.jsx
import React from "react";
import { useTheme } from "../../theme/tokens.js";
import TopbarActions from "../common/TopbarActions.jsx";

export default function DesktopTopbar({ onLogout, userEmail, isLoggedIn, onOpenLogin, onSwitchAccount }) {
  const C = useTheme();
  return (
    <div className="desktop-topbar">
      <span />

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
