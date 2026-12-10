// Halaman Reset Journal layar penuh (menggantikan popup reset lama).
// Nama file & props tetap sama, jadi App.jsx tidak perlu diubah.
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { EmailAuthProvider, reauthenticateWithCredential, sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebase";
import { useTheme, SANS } from "../../theme/tokens.js";

const RADIUS = 12;
const FIELD_BG = "rgba(255,255,255,0.04)";

export default function ResetModal({ open, email, onClose, onReset }) {
  const C = useTheme();
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [message, setMessage] = useState({ text: "", ok: false });
  const [busy, setBusy] = useState(false);
  // readOnly sampai diklik, supaya browser tidak mengisi password tersimpan.
  const [locked, setLocked] = useState(true);

  useEffect(() => {
    if (open) { setPassword(""); setShowPw(false); setMessage({ text: "", ok: false }); setBusy(false); setLocked(true); }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; document.removeEventListener("keydown", onKey); };
  }, [open, onClose]);

  async function forgot() {
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({ text: `Password reset link sent to ${email}.`, ok: true });
    } catch (err) {
      setMessage({ text: "Could not send the link. Try again later.", ok: false });
    }
  }

  async function confirm() {
    if (!password || busy) return;
    setBusy(true);
    setMessage({ text: "", ok: false });
    try {
      await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(email, password));
    } catch (err) {
      const wrong = ["auth/wrong-password", "auth/invalid-credential"].includes(err.code);
      setMessage({ text: wrong ? "Wrong password." : "Could not verify. Try again later.", ok: false });
      setBusy(false);
      return;
    }
    try {
      await onReset();
      onClose();
    } catch (err) {
      setMessage({ text: "Reset failed. Please try again.", ok: false });
      setBusy(false);
    }
  }

  const link = {
    background: "transparent", border: "none", padding: "0 0 1px", cursor: "pointer",
    color: C.ink, fontFamily: SANS, fontSize: 15, fontWeight: 500,
    borderBottom: `1px solid ${C.line}`,
  };
  const disabled = !password || busy;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="reset-page"
          role="dialog" aria-modal="true" aria-label="Reset journal"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.14, ease: "easeIn" } }}
          style={{
            position: "fixed", inset: 0, zIndex: 200, background: C.bg, color: C.ink,
            fontFamily: SANS, overflowY: "auto", WebkitOverflowScrolling: "touch",
          }}
        >
          <style>{`
            .reset-input::placeholder { color: ${C.faint}; }
            .reset-input { outline: none; box-shadow: none; transition: border-color .12s ease, box-shadow .12s ease; }
            .reset-input:focus { border-color: ${C.clay} !important; box-shadow: 0 0 0 3px ${C.clayWash}; }
            .reset-input:-webkit-autofill { -webkit-text-fill-color: ${C.ink}; -webkit-box-shadow: 0 0 0 100px #1a1a1a inset; }
          `}</style>

          <div style={{ maxWidth: 420, margin: "0 auto", padding: "20px 24px 40px", minHeight: "100%", boxSizing: "border-box" }}>
            <button
              type="button" onClick={onClose} aria-label="Back"
              style={{
                width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center",
                background: FIELD_BG, border: `1px solid ${C.line}`, borderRadius: RADIUS,
                color: C.ink, cursor: "pointer", padding: 0,
              }}
            >
              <ArrowLeft size={20} />
            </button>

            <h1 style={{ fontSize: 38, fontWeight: 700, margin: "44px 0 10px", letterSpacing: "-0.02em" }}>
              Reset journal
            </h1>
            <div style={{ fontSize: 15, color: C.muted, lineHeight: 1.55, marginBottom: 32 }}>
              All trades and images will be permanently deleted. Enter your password to confirm.
            </div>

            <div style={{ position: "relative", marginBottom: 16 }}>
              <input
                type={showPw ? "text" : "password"} name="reset-confirm" autoComplete="new-password"
                className="reset-input" placeholder="Password"
                readOnly={locked} onFocus={() => setLocked(false)} value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && confirm()}
                style={{
                  width: "100%", boxSizing: "border-box", height: 54,
                  background: FIELD_BG, border: `1px solid ${C.line}`, borderRadius: RADIUS,
                  padding: "0 52px 0 16px", color: C.ink, fontFamily: SANS, fontSize: 16,
                }}
              />
              <button
                type="button" onClick={() => setShowPw((v) => !v)}
                aria-label={showPw ? "Hide password" : "Show password"}
                style={{
                  position: "absolute", right: 6, top: 6, width: 42, height: 42,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  background: "transparent", border: "none", color: C.muted, cursor: "pointer", padding: 0,
                }}
              >
                {showPw ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>

            {message.text && (
              <div style={{
                background: message.ok ? C.sageWash : C.rustWash, color: message.ok ? C.sage : C.rustRed,
                borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16,
              }}>
                {message.text}
              </div>
            )}

            <button
              type="button" disabled={disabled} onClick={confirm}
              style={{
                width: "100%", height: 54, borderRadius: RADIUS, border: "none",
                background: C.popupDangerRed, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 16,
                cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
              }}
            >
              {busy ? "Please wait..." : "Reset journal"}
            </button>
            <button
              type="button" onClick={onClose}
              style={{
                width: "100%", height: 54, borderRadius: RADIUS, marginTop: 12,
                background: FIELD_BG, border: `1px solid ${C.line}`, color: C.ink,
                fontFamily: SANS, fontWeight: 600, fontSize: 16, cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <div style={{ display: "flex", justifyContent: "center", marginTop: 28 }}>
              <button type="button" onClick={forgot} style={link}>Forgot password?</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.getElementById("root") || document.body
  );
}
