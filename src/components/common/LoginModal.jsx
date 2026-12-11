// Halaman Sign in / Sign up layar penuh (menggantikan popup login lama).
// Nama file & props (open, onClose) tetap sama, jadi App.jsx tidak perlu diubah.
// Mendukung email + password, Google, dan Apple (lihat AuthParts.jsx).
import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { Eye, EyeOff, Mail, Lock, ShieldCheck } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithPopup,
  signInWithRedirect,
} from "firebase/auth";
import { auth } from "../../firebase.js";
import { useTheme, SANS } from "../../theme/tokens.js";
import {
  RADIUS, TRACK, PROVIDERS, ProviderLogo, Spinner, authCss,
  SILENT_SOCIAL_ERRORS, socialError, pageMotion,
} from "./AuthParts.jsx";

function friendlyError(code) {
  switch (code) {
    case "auth/invalid-email": return "That email address doesn't look right.";
    case "auth/user-not-found": return "No account found with that email.";
    case "auth/wrong-password":
    case "auth/invalid-credential": return "Incorrect email or password.";
    case "auth/email-already-in-use": return "An account already exists with that email. Try signing in instead.";
    case "auth/weak-password": return "Password should be at least 6 characters.";
    case "auth/too-many-requests": return "Too many attempts. Please wait a bit and try again.";
    case "auth/network-request-failed": return "Network error. Check your connection and try again.";
    case "auth/user-disabled": return "This account has been disabled.";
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
  const [socialBusy, setSocialBusy] = useState(""); // "google" | "apple" | ""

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
    if (open) { setPassword(""); setShowPw(false); setError(""); setInfo(""); setBusy(false); setSocialBusy(""); }
  }, [open]);

  const anyBusy = busy || !!socialBusy;

  async function handleSubmit(e) {
    e.preventDefault();
    if (anyBusy) return;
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

  async function handleSocial(key) {
    if (anyBusy) return;
    setError(""); setInfo("");
    setSocialBusy(key);
    const { label, make } = PROVIDERS[key];
    const provider = make();
    try {
      await signInWithPopup(auth, provider);
      onClose();
    } catch (err) {
      if (err.code === "auth/popup-blocked") {
        // Browser memblokir popup (umum di HP): pindah ke mode redirect.
        try { await signInWithRedirect(auth, provider); return; }
        catch (err2) { setError(socialError(err2.code, label)); }
      } else if (!SILENT_SOCIAL_ERRORS.includes(err.code)) {
        setError(socialError(err.code, label));
      }
    } finally {
      setSocialBusy("");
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

  const isLogin = mode === "login";

  const label = { fontSize: 12, fontWeight: 600, color: C.muted, marginBottom: 7, letterSpacing: "0.01em" };
  const field = {
    width: "100%", boxSizing: "border-box", height: 52,
    background: "transparent", border: `1px solid ${error ? C.rustRed : C.line}`,
    borderRadius: RADIUS, padding: "0 16px 0 46px", color: C.ink,
    fontFamily: SANS, fontSize: 16,
  };
  const leadIcon = { position: "absolute", left: 16, top: "50%", transform: "translateY(-50%)", color: C.faint, pointerEvents: "none" };
  const socialBtn = {
    width: "100%", height: 52, borderRadius: RADIUS, border: "none",
    background: TRACK, color: C.ink, fontFamily: SANS, fontWeight: 600, fontSize: 15.5,
    display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
    cursor: "pointer", padding: 0,
  };
  const link = {
    background: "transparent", border: "none", padding: 0, cursor: "pointer",
    color: C.ink, fontFamily: SANS, fontSize: 14.5, fontWeight: 600,
  };

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="login-page"
          role="dialog" aria-modal="true" aria-label={isLogin ? "Sign in" : "Sign up"}
          {...pageMotion}
          style={{
            position: "fixed", inset: 0, zIndex: 200, background: C.bg, color: C.ink,
            fontFamily: SANS, overflowY: "auto", WebkitOverflowScrolling: "touch",
          }}
        >
          <style>{authCss(C)}</style>

          <div style={{ maxWidth: 420, margin: "0 auto", padding: "56px 24px 32px", minHeight: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column" }}>
            {/* Pergantian Sign in <-> Sign up memakai gerak yang sama dengan efek masuk halaman:
                konten lama keluar singkat, lalu konten baru masuk (geser tipis + fade). */}
            <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={mode}
              initial={pageMotion.initial}
              animate={pageMotion.animate}
              exit={pageMotion.exit}
            >
            <h1 style={{ fontSize: 34, fontWeight: 700, margin: "0 0 8px", letterSpacing: "-0.02em", lineHeight: 1.15 }}>
              {isLogin ? "Welcome back" : "Create your account"}
            </h1>
            <div style={{ fontSize: 15, color: C.muted, marginBottom: 28, lineHeight: 1.5 }}>
              {isLogin ? "Sign in to sync and review your trades." : "Start journaling and keep your trades synced across devices."}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {Object.keys(PROVIDERS).map((key) => (
                <button
                  key={key} type="button" className="auth-btn auth-secondary"
                  onClick={() => handleSocial(key)} disabled={anyBusy}
                  style={{ ...socialBtn, opacity: anyBusy && socialBusy !== key ? 0.5 : 1 }}
                >
                  {socialBusy === key ? <Spinner /> : <ProviderLogo name={key} />}
                  <span>{socialBusy === key ? "Connecting..." : `Continue with ${PROVIDERS[key].label}`}</span>
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 14, margin: "26px 0" }} aria-hidden="true">
              <div style={{ flex: 1, height: 1, background: C.line }} />
              <span style={{ fontSize: 12, color: C.faint, fontWeight: 600, letterSpacing: "0.06em" }}>OR</span>
              <div style={{ flex: 1, height: 1, background: C.line }} />
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div style={{ marginBottom: 16 }}>
                <div style={label}>Email</div>
                <div style={{ position: "relative" }}>
                  <Mail size={18} style={leadIcon} />
                  <input
                    type="email" name="email" className="auth-input" value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com" autoComplete="email" style={field}
                  />
                </div>
              </div>

              <div style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
                  <div style={label}>Password</div>
                  {isLogin && (
                    <button type="button" onClick={handleForgotPassword} className="auth-link" style={{ ...link, fontSize: 12.5, color: C.muted, marginBottom: 7 }}>
                      Forgot password?
                    </button>
                  )}
                </div>
                <div style={{ position: "relative" }}>
                  <Lock size={18} style={leadIcon} />
                  <input
                    type={showPw ? "text" : "password"} name="password" className="auth-input" value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={isLogin ? "Your password" : "At least 6 characters"}
                    autoComplete={isLogin ? "current-password" : "new-password"}
                    style={{ ...field, paddingRight: 52 }}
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

              <div aria-live="polite">
                {error && (
                  <div style={{ background: C.rustWash, color: C.rustRed, borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16, lineHeight: 1.45 }}>
                    {error}
                  </div>
                )}
                {info && (
                  <div style={{ background: C.sageWash, color: C.sage, borderRadius: RADIUS, padding: "11px 14px", fontSize: 13.5, marginBottom: 16, lineHeight: 1.45 }}>
                    {info}
                  </div>
                )}
              </div>

              <button
                type="submit" disabled={anyBusy} className="auth-btn auth-primary"
                style={{
                  width: "100%", height: 52, borderRadius: RADIUS, border: "none",
                  background: C.ink, color: C.bg, fontFamily: SANS, fontWeight: 700, fontSize: 16,
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
                  cursor: anyBusy ? "not-allowed" : "pointer", opacity: anyBusy ? 0.6 : 1,
                }}
              >
                {busy && <Spinner />}
                {busy ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
              </button>
            </form>

            <button
              type="button" onClick={onClose} disabled={busy} className="auth-btn auth-secondary"
              style={{
                width: "100%", height: 52, borderRadius: RADIUS, marginTop: 12,
                background: TRACK, border: "none", color: C.ink,
                fontFamily: SANS, fontWeight: 600, fontSize: 16, cursor: "pointer",
              }}
            >
              Cancel
            </button>

            <div style={{ textAlign: "center", marginTop: 24, fontSize: 14.5, color: C.muted }}>
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button type="button" className="auth-link" onClick={() => switchMode(isLogin ? "signup" : "login")} style={link}>
                {isLogin ? "Sign up" : "Sign in"}
              </button>
            </div>

            </motion.div>
            </AnimatePresence>

            <div style={{ flex: 1, minHeight: 28 }} />
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, fontSize: 12, color: C.faint }}>
              <ShieldCheck size={14} />
              <span>Secured by Firebase Authentication</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.getElementById("root") || document.body);
}
