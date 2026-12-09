// Reset jurnal setelah pengguna memasukkan password login lagi.
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { EmailAuthProvider, reauthenticateWithCredential, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase";
import { useTheme, SANS } from "../../theme/tokens.js";
import { backdropMotion, cardMotion, backdropStyle, MODAL_SHADOW, MODAL_RADIUS, CONTROL_RADIUS } from "../../theme/modalMotion.js";

export default function ResetModal({ open, email, onClose, onReset }) {
  const C = useTheme();
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  // readOnly sampai diklik, supaya browser tidak mengisi password tersimpan.
  const [locked, setLocked] = useState(true);

  // Bersihkan isian setiap kali popup dibuka lagi (komponen tetap mounted
  // supaya animasi keluar bisa jalan).
  useEffect(() => {
    if (open) { setPassword(""); setMessage(""); setBusy(false); setLocked(true); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  const btn = {
    borderRadius: CONTROL_RADIUS,
    flex: 1, padding: "10px 0", border: `1px solid ${C.line}`, background: "transparent",
    color: C.ink, fontFamily: SANS, fontSize: 13, fontWeight: 600, cursor: "pointer",
  };

  async function forgot() {
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage(`Password reset link sent to ${email}.`);
    } catch (err) {
      setMessage("Could not send the link. Try again later.");
    }
  }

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
    <AnimatePresence>
    {open && (
    <motion.div key="reset-overlay" onClick={onClose} {...backdropMotion} style={backdropStyle(65, 20)}>
      <motion.div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} {...cardMotion}
        style={{ width: "100%", maxWidth: 320, background: C.paper, border: `1px solid ${C.line}`, borderRadius: MODAL_RADIUS, boxShadow: MODAL_SHADOW, padding: 20, color: C.ink, fontFamily: SANS }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Reset Journal</div>
        <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.5, marginBottom: 14 }}>
          All trades and images will be permanently deleted. Enter your password to confirm.
        </div>
        <style>{`
          .reset-input { box-shadow: none; transition: border-color .12s ease, box-shadow .12s ease; }
          .reset-input:focus { outline: none; border-color: ${C.clay} !important; box-shadow: 0 0 0 3px ${C.clayWash} !important; }
          .reset-input:autofill { filter: none; box-shadow: 0 0 0 100px ${C.inputBg} inset !important; -webkit-text-fill-color: ${C.ink}; }
        `}</style>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, fontSize: 12 }}>
          <span style={{ color: C.muted, fontWeight: 600 }}>PASSWORD</span>
          <button type="button" onClick={forgot} style={{ background: "transparent", border: "none", padding: 0, color: C.muted, fontFamily: SANS, fontSize: 11, cursor: "pointer" }}>
            Forgot password?
          </button>
        </div>
        <input
          type="password" name="reset-confirm" autoComplete="new-password" className="reset-input"
          readOnly={locked} onFocus={() => setLocked(false)} value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
          style={{ width: "100%", boxSizing: "border-box", background: C.inputBg, border: `1px solid ${C.line}`, color: C.ink, fontFamily: SANS, fontSize: 16, padding: "12px 14px", marginBottom: 12, borderRadius: CONTROL_RADIUS }}
        />
        {message && <div style={{ fontSize: 12, marginBottom: 12 }}>{message}</div>}
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" style={btn} onClick={onClose}>Cancel</button>
          <button type="button" style={{ ...btn, background: C.popupDangerRed }} disabled={!password || busy} onClick={confirm}>
            {busy ? "Please wait..." : "Reset"}
          </button>
        </div>
      </motion.div>
    </motion.div>
    )}
    </AnimatePresence>,
    document.getElementById("root") || document.body
  );
}
