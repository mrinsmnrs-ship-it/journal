// Modal konfirmasi Yes/No (dipakai untuk logout). Tampilannya disamakan dengan
// halaman Sign in: sudut rounded 12, kolom/tombol tinggi 50, tanpa blur (ringan di HP).
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { useTheme, SANS } from "../../theme/tokens.js";

const RADIUS = 12;
const FIELD_BG = "rgba(255,255,255,0.04)";

export default function ConfirmModal({
  open, onClose, onConfirm,
  title = "Are you sure?", message = "",
  confirmLabel = "Yes", cancelLabel = "No",
}) {
  const C = useTheme();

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

  const btn = {
    flex: 1, height: 50, borderRadius: RADIUS, fontFamily: SANS, fontSize: 15,
    cursor: "pointer", padding: 0,
  };

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          key="confirm-backdrop"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.15 } }}
          exit={{ opacity: 0, transition: { duration: 0.1 } }}
          style={{
            position: "fixed", inset: 0, zIndex: 210, padding: 20, boxSizing: "border-box",
            display: "flex", alignItems: "center", justifyContent: "center",
            background: "rgba(0,0,0,0.72)",
          }}
        >
          <motion.div
            role="dialog" aria-modal="true" aria-label={title}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.18, ease: [0.2, 0.8, 0.2, 1] } }}
            exit={{ opacity: 0, y: 6, scale: 0.98, transition: { duration: 0.12, ease: "easeIn" } }}
            style={{
              width: "100%", maxWidth: 360, boxSizing: "border-box",
              background: C.bg, border: `1px solid ${C.line}`, borderRadius: 16,
              padding: 24, fontFamily: SANS, color: C.ink,
              boxShadow: "0 16px 48px rgba(0,0,0,0.6)",
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: message ? 8 : 22 }}>
              {title}
            </div>
            {message && (
              <div style={{ fontSize: 14.5, lineHeight: 1.55, color: C.muted, marginBottom: 24 }}>
                {message}
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button" onClick={onClose}
                style={{ ...btn, background: FIELD_BG, border: `1px solid ${C.line}`, color: C.ink, fontWeight: 600 }}
              >
                {cancelLabel}
              </button>
              <button
                type="button" onClick={() => { onClose(); onConfirm(); }}
                style={{ ...btn, background: C.popupDangerRed, border: "none", color: "#fff", fontWeight: 700 }}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.getElementById("root") || document.body);
}
