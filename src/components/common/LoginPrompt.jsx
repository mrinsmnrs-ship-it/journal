// Tampilan "harus login", dipakai di semua halaman saat belum login.
import React from "react";
import { Lock } from "lucide-react";
import { SANS, useTheme } from "../../theme/tokens.js";
import RevealItem from "../RevealItem.jsx";

export default function LoginPrompt({ onRequestLogin }) {
  const C = useTheme();
  return (
    <RevealItem>
    <div style={{
      background: C.paperSoftLight, padding: "48px 24px", width: "100%", boxSizing: "border-box",
      display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14,
    }}>
      {/* !important di class mengalahkan aturan global "semua sudut lancip" */}
      <style>{`.login-lock { border-radius: 50% !important; }`}</style>
      <div className="login-lock" style={{
        width: 48, height: 48, background: C.paperSoft, border: `1px solid ${C.edge}`,
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        <Lock size={20} color={C.faint} />
      </div>
      <div style={{ fontSize: 17, fontWeight: 700, color: C.ink, fontFamily: SANS }}>Log in to add a trade</div>
      <div style={{ fontSize: 13.5, color: C.muted, maxWidth: 320, lineHeight: 1.5, fontFamily: SANS }}>
        Create a free account or log in first so your trades are saved and synced to your journal.
      </div>
      <button type="button" onClick={onRequestLogin} style={{
        marginTop: 6, padding: "12px 28px", border: "none", background: C.btnAccent,
        color: C.btnAccentTextActive, fontFamily: SANS, fontWeight: 700, fontSize: 14.5, cursor: "pointer",
      }}>
        Log In / Sign Up
      </button>
    </div>
    </RevealItem>
  );
}
