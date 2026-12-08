// Reset jurnal setelah pengguna memasukkan password login lagi.
import { useState } from "react";
import { createPortal } from "react-dom";
import { EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import { auth } from "../../firebase";
import { useTheme, SANS } from "../../theme/tokens.js";

export default function ResetModal({ email, onClose, onReset }) {
  const C = useTheme();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const btn = {
    flex: 1, padding: "10px 0", border: `1px solid ${C.line}`, background: "transparent",
    color: C.ink, fontFamily: SANS, fontSize: 13, fontWeight: 600, cursor: "pointer",
  };

  async function confirm() {
    if (!password || busy) return;
    setBusy(true);
    setMessage("");
    try {
      await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(email, password));
    } catch (err) {
      const wrong = ["auth/wrong-password", "auth/invalid-credential"].includes(err.code);
      setMessage(wrong ? "Wrong password." : "Could not verify. Try again later.");
      setBusy(false);
      return;
    }
    try {
      await onReset();
      onClose();
    } catch (err) {
      setMessage("Reset failed. Please try again.");
      setBusy(false);
    }
  }

  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 65, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div role="dialog" aria-modal="true" style={{ width: "100%", maxWidth: 320, background: C.paper, border: `1px solid ${C.line}`, padding: 20, color: C.ink, fontFamily: SANS }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Reset Journal</div>
        <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.5, marginBottom: 14 }}>
          All trades and images will be permanently deleted. Enter your password to confirm.
        </div>
        <input
          type="password" autoComplete="current-password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
          style={{ width: "100%", boxSizing: "border-box", background: "transparent", border: `1px solid ${C.line}`, color: C.ink, fontFamily: SANS, fontSize: 16, padding: 10, marginBottom: 12, borderRadius: 0 }}
        />
        {message && <div style={{ fontSize: 12, marginBottom: 12 }}>{message}</div>}
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" style={btn} onClick={onClose}>Cancel</button>
          <button type="button" style={{ ...btn, background: C.popupDangerRed }} disabled={!password || busy} onClick={confirm}>
            {busy ? "Please wait..." : "Reset"}
          </button>
        </div>
      </div>
    </div>,
    document.getElementById("root") || document.body
  );
}
