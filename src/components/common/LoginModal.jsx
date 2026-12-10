// Halaman Sign in / Sign up layar penuh (menggantikan popup login lama).
// Nama file & props (open, onClose) tetap sama, jadi App.jsx tidak perlu diubah.
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth } from "../../firebase.js";
import { useTheme, SANS } from "../../theme/tokens.js";

const RADIUS = 12;                       // sudut kolom & tombol (rounded, bukan pill)
const FIELD_BG = "rgba(255,255,255,0.04)";

function friendlyError(code) {
  switch (code) {
    case "auth/invalid-email": return "That email address doesn't look right.";
    case "auth/user-not-found": return "No account found with that email.";
    case "auth/wrong-password":
    case "auth/invalid-credential": return "Incorrect email or password.";
    case "auth/email-already-in-use": return "An account already exists with that email. Try signing in instead.";
    case "auth/weak-password": return "Password should be at least 6 characters.";
    case "auth/too-many-requests": return "Too many attempts. Please wait a bit and try again.";
    default: return "Something went wrong. Please try again.";
  }
}

export default function LoginModal({ open, onClose }) {
  const C = useTheme();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Bersihkan isian tiap kali halaman dibuka lagi.
  useEffect(() => {
    if (open) { setPassword(""); setShowPw(false); setError(""); setInfo(""); setBusy(false); }
  }, [open]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setInfo("");
    if (!email.trim() || !password) {
      setError("Please enter both email and password.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await signInWithEmailAndPassword(auth, email.trim(), password);
      else await createUserWithEmailAndPassword(auth, email.trim(), password);
      onClose();
    } catch (err) {
      setError(friendlyError(err.code));
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    setError(""); setInfo("");
    if (!email.trim()) {
      setError("Type your email above first, then tap 'Forgot password'.");
      return;
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setInfo("Password reset email sent. Check your inbox.");
    } catch (err) {
      setError(friendlyError(err.code));
    }
  }

  function switchMode(next) {
    setMode(next);
    setError(""); setInfo("");
  }

  const field = {
    width: "100%", boxSizing: "border-box", height: 54,
    background: FIELD_BG, border: `1px solid ${error ? C.rustRed : C.line}`,
    borderRadius: RADIUS, padding: "0 16px", color: C.ink,
    fontFamily: SANS, fontSize: 16,
  };
  const link = {
    background: "transparent", border: "none", padding: "0 0 1px", cursor: "pointer",
    color: C.ink, fontFamily: SANS, fontSize: 15, fontWeight: 500,
    borderBottom: `1px solid ${C.line}`,
  };
  const isLogin = mode === "login";

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="login-page"
          role="dialog" aria-modal="true" aria-label={isLogin ? "Sign in" : "Sign up"}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: "easeOut" } }}
          exit={{ opacity: 0, y: 8, transition: { duration: 0.14, ease: "easeIn" } }}
          style={{
            position: "fixed", inset: 0, zIndex: 200, background: C.bg, color: C.ink,
            fontFamily: SANS, overflowY: "auto", WebkitOverflowScrolling: "touch",
          }}
        >
          <style>{`
            .auth-input::placeholder { color: ${C.faint}; }
            .auth-input { outline: none; box-shadow: none; transition: border-color .12s ease, box-shadow .12s ease; }
            .auth-input:focus { border-color: ${C.clay} !important; box-shadow: 0 0 0 3px ${C.clayWash}; }
            .auth-input:-webkit-autofill { -webkit-text-fill-color: ${C.ink}; -webkit-box-shadow: 0 0 0 100px #1a1a1a inset; }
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

            <h1 style={{ fontSize: 38, fontWeight: 700, margin: "44px 0 6px", letterSpacing: "-0.02em" }}>
              {isLogin ? "Sign in" : "Sign up"}
            </h1>
            <div style={{ fontSize: 15, color: C.muted, marginBottom: 32 }}>
              {isLogin ? "Sign in to sync your trades." : "Create an account to get started."}
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <input
                type="email" className="auth-input" value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email" autoComplete="email" style={{ ...field, marginBottom: 14 }}
              />

              <div style={{ position: "relative", marginBottom: 16 }}>
                <input
                  type={showPw ? "text" : "password"} className="auth-input" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password" autoComplete={isLogin ? "current-password" : "new-password"}
                  style={{ ...field, paddingRight: 52 }}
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

              {error && (
                <div style={{ background: C.rustWash, color: C.rustRed, borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16 }}>
                  {error}
                </div>
              )}
              {info && (
                <div style={{ background: C.sageWash, color: C.sage, borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16 }}>
                  {info}
                </div>
              )}

              <button
                type="submit" disabled={busy}
                style={{
                  width: "100%", height: 54, borderRadius: RADIUS, border: "none",
                  background: C.btnAccent, color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 16,
                  cursor: busy ? "not-allowed" : "pointer", opacity: busy ? 0.6 : 1,
                }}
              >
                {busy ? "Please wait..." : isLogin ? "Sign in" : "Sign up"}
              </button>
            </form>

            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 18, marginTop: 28 }}>
              {isLogin && (
                <button type="button" onClick={handleForgotPassword} style={link}>Forgot password?</button>
              )}
              <div style={{ fontSize: 15, color: C.muted }}>
                {isLogin ? "No account? " : "Already have an account? "}
                <button type="button" onClick={() => switchMode(isLogin ? "signup" : "login")} style={link}>
                  {isLogin ? "Sign up" : "Sign in"}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.getElementById("root") || document.body);
}
