// Halaman Reset Journal layar penuh (menggantikan popup reset lama).
// Nama file & props tetap sama, jadi App.jsx tidak perlu diubah.
// Akun email+password: konfirmasi dengan password. Akun Google/Apple:
// konfirmasi dengan login ulang lewat provider yang sama.
import { useState, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Eye, EyeOff, Lock, Mail, AlertTriangle } from "lucide-react";
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../../firebase";
import { useTheme, SANS } from "../../theme/tokens.js";
import BrandMark from "../../BrandMark.jsx";
import {
  RADIUS, TRACK, PROVIDERS, ProviderLogo, Spinner, authCss,
  SILENT_SOCIAL_ERRORS, socialError,
} from "./AuthParts.jsx";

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

  // Cara akun ini login: password, atau Google / Apple.
  const method = useMemo(() => {
    const ids = (auth.currentUser?.providerData || []).map((p) => p.providerId);
    if (ids.includes("password")) return "password";
    if (ids.includes(PROVIDERS.google.id)) return "google";
    if (ids.includes(PROVIDERS.apple.id)) return "apple";
    return "password";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const isPassword = method === "password";

  async function forgot() {
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage({ text: `Password reset link sent to ${email}.`, ok: true });
    } catch (err) {
      setMessage({ text: "Could not send the link. Try again later.", ok: false });
    }
  }

  async function confirm() {
    if (busy || (isPassword && !password)) return;
    setBusy(true);
    setMessage({ text: "", ok: false });
    try {
      if (isPassword) {
        await reauthenticateWithCredential(auth.currentUser, EmailAuthProvider.credential(email, password));
      } else {
        await reauthenticateWithPopup(auth.currentUser, PROVIDERS[method].make());
      }
    } catch (err) {
      if (!isPassword && SILENT_SOCIAL_ERRORS.includes(err.code)) {
        setBusy(false);
        return;
      }
      const wrong = ["auth/wrong-password", "auth/invalid-credential"].includes(err.code);
      setMessage({
        text: isPassword
          ? (wrong ? "Wrong password." : "Could not verify. Try again later.")
          : socialError(err.code, PROVIDERS[method].label),
        ok: false,
      });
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

  const label = { fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 7, letterSpacing: "0.01em" };
  const leadIcon = { position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: C.faint, pointerEvents: "none" };
  const link = {
    background: "transparent", border: "none", padding: 0, cursor: "pointer",
    color: C.muted, fontFamily: SANS, fontSize: 12.5, fontWeight: 600, marginBottom: 7,
  };
  const disabled = busy || (isPassword && !password);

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
          <style>{authCss(C)}</style>

          <div style={{ maxWidth: 420, margin: "0 auto", padding: "20px 24px 32px", minHeight: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <button
                type="button" onClick={onClose} aria-label="Back" className="auth-btn auth-secondary"
                style={{
                  width: 42, height: 42, display: "flex", alignItems: "center", justifyContent: "center",
                  background: TRACK, border: `1px solid ${C.line}`, borderRadius: RADIUS,
                  color: C.ink, cursor: "pointer", padding: 0,
                }}
              >
                <ArrowLeft size={20} />
              </button>
              <BrandMark style={{ width: 38, color: C.ink }} />
            </div>

            <h1 style={{ fontSize: 34, fontWeight: 700, margin: "40px 0 8px", letterSpacing: "-0.02em", lineHeight: 1.15 }}>
              Reset journal
            </h1>
            <div style={{ fontSize: 15, color: C.muted, lineHeight: 1.5, marginBottom: 24 }}>
              {isPassword
                ? "Confirm your password to wipe this journal."
                : `Confirm with ${PROVIDERS[method].label} to wipe this journal.`}
            </div>

            <div style={{
              display: "flex", gap: 12, alignItems: "flex-start",
              background: C.rustWash, border: `1px solid ${C.rustRed}33`, borderRadius: RADIUS,
              padding: "14px 16px", marginBottom: 22,
            }}>
              <AlertTriangle size={20} style={{ color: C.rustRed, flexShrink: 0, marginTop: 1 }} />
              <div style={{ fontSize: 13.5, lineHeight: 1.5, color: C.ink }}>
                <div style={{ fontWeight: 700, marginBottom: 2 }}>This can't be undone</div>
                <div style={{ color: C.muted }}>All trades and attached images will be permanently deleted.</div>
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <div style={label}>Signed in as</div>
              <div style={{
                display: "flex", alignItems: "center", gap: 12, height: 52, boxSizing: "border-box",
                background: TRACK, border: `1px solid ${C.line}`, borderRadius: RADIUS, padding: "0 16px",
                color: C.muted, fontSize: 15, minWidth: 0,
              }}>
                {isPassword ? <Mail size={18} style={{ color: C.faint, flexShrink: 0 }} /> : <ProviderLogo name={method} size={18} />}
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</span>
              </div>
            </div>

            {isPassword && (
              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={label}>Password</div>
                  <button type="button" onClick={forgot} className="auth-link" style={link}>Forgot password?</button>
                </div>
                <div style={{ position: "relative" }}>
                  <Lock size={18} style={leadIcon} />
                  <input
                    type={showPw ? "text" : "password"} name="reset-confirm" autoComplete="new-password"
                    className="auth-input" placeholder="Your password"
                    readOnly={locked} onFocus={() => setLocked(false)} value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && confirm()}
                    style={{
                      width: "100%", boxSizing: "border-box", height: 52,
                      background: TRACK, border: `1px solid ${C.line}`, borderRadius: RADIUS,
                      padding: "0 52px 0 46px", color: C.ink, fontFamily: SANS, fontSize: 16,
                    }}
                  />
                  <button
                    type="button" onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? "Hide password" : "Show password"}
                    style={{
                      position: "absolute", right: 5, top: 5, width: 42, height: 42,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      background: "transparent", border: "none", color: C.muted, cursor: "pointer", padding: 0,
                    }}
                  >
                    {showPw ? <Eye size={19} /> : <EyeOff size={19} />}
                  </button>
                </div>
              </div>
            )}

            <div aria-live="polite">
              {message.text && (
                <div style={{
                  background: message.ok ? C.sageWash : C.rustWash, color: message.ok ? C.sage : C.rustRed,
                  borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16, lineHeight: 1.45,
                }}>
                  {message.text}
                </div>
              )}
            </div>

            <button
              type="button" disabled={disabled} onClick={confirm} className="auth-btn auth-primary"
              style={{
                width: "100%", height: 52, borderRadius: RADIUS, border: "none",
                background: C.popupDangerRed, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 16,
                display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.5 : 1,
              }}
            >
              {busy && <Spinner />}
              {busy ? "Please wait..." : isPassword ? "Reset journal" : `Confirm with ${PROVIDERS[method].label} & reset`}
            </button>
            <button
              type="button" onClick={onClose} disabled={busy} className="auth-btn auth-secondary"
              style={{
                width: "100%", height: 52, borderRadius: RADIUS, marginTop: 12,
                background: TRACK, border: `1px solid ${C.line}`, color: C.ink,
                fontFamily: SANS, fontWeight: 600, fontSize: 16, cursor: "pointer",
              }}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.getElementById("root") || document.body
  );
}
