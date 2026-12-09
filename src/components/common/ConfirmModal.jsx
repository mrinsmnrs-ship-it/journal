// ============================================================================
// components/common/ConfirmModal.jsx
// -----------------------------------------------------------------------------
// Modal konfirmasi Yes/No generik (dipakai untuk logout, dan bisa dipakai
// ulang untuk konfirmasi lain). Pola modal (portal ke <body>, backdrop
// gelap, kartu scale+blur) sama seperti HelpModal.jsx / ImageLightbox.jsx
// supaya konsisten dengan popup lain di app ini.
// ============================================================================
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { backdropMotion, cardMotion, backdropStyle, MODAL_SHADOW, MODAL_RADIUS, CONTROL_RADIUS } from "../../theme/modalMotion.js";
import { useTheme, SANS } from "../../theme/tokens.js";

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
    function handleKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  const content = (
    <AnimatePresence>
      {open && (
        <motion.div
          onClick={onClose}
          {...backdropMotion}
          style={{
            ...backdropStyle(70, 20),
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => e.stopPropagation()}
            {...cardMotion}
            style={{
              position: "relative", width: "100%", maxWidth: 320,
              background: C.paper, border: `1px solid ${C.line}`,
              boxShadow: MODAL_SHADOW, borderRadius: MODAL_RADIUS,
              padding: 24, fontFamily: SANS, color: C.ink,
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: message ? 8 : 20 }}>
              {title}
            </div>
            {message && (
              <div style={{ fontSize: 13.5, lineHeight: 1.5, color: C.inkSoft, marginBottom: 20 }}>
                {message}
              </div>
            )}
            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="button"
                onClick={onClose}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: CONTROL_RADIUS,
                  border: `1px solid ${C.line}`, background: "transparent",
                  color: C.ink, fontFamily: SANS, fontSize: 14, fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {cancelLabel}
              </button>
              <button
                type="button"
                onClick={() => { onClose(); onConfirm(); }}
                style={{
                  flex: 1, padding: "10px 0", borderRadius: CONTROL_RADIUS,
                  border: "none", background: C.popupDangerRed,
                  color: "#ffffff", fontFamily: SANS, fontSize: 14, fontWeight: 700,
                  cursor: "pointer",
                }}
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
