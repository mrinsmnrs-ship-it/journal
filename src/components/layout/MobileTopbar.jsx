// src/components/layout/MobileTopbar.jsx
import React from "react";
import { useTheme } from "../../theme/tokens.js";
import TopbarActions from "../common/TopbarActions.jsx";

export default function MobileTopbar({ onLogout, isLoggedIn, onOpenLogin, onSwitchAccount }) {
  const C = useTheme();
  return (
    <div className="mobile-topbar">
      <span />
      <TopbarActions onSwitchAccount={onSwitchAccount} onLogout={onLogout} isLoggedIn={isLoggedIn} onOpenLogin={onOpenLogin} />
    </div>
  );
}
