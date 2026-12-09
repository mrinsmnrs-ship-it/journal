// src/components/ImageLightbox.jsx
// Full-size image popup — same "mobile style" modal treatment as
// DateField's calendar (portal to <body>, dark backdrop, centered card
// that scales/blurs in), just holding an <img> instead of a grid.
import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import { backdropMotion, cardMotion, backdropStyle, MODAL_SHADOW, MODAL_RADIUS, CONTROL_RADIUS } from "../theme/modalMotion.js";
import { useTheme } from "../theme/tokens.js";

export default function ImageLightbox({ src, onClose }) {
  const C = useTheme();
  useEffect(() => {
    if (!src) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prevOverflow; };
  }, [src]);

  const content = (
    <AnimatePresence>
      {src && (
        <motion.div
          onClick={onClose}
          {...backdropMotion}
          style={{
            ...backdropStyle(49, 20),
          }}
        >
          <motion.div
            onClick={(e) => e.stopPropagation()}
            {...cardMotion}
            style={{ position: "relative", maxWidth: "100%", maxHeight: "100%" }}
          >
            <img src={src} alt="" style={{
              display: "block", maxWidth: "90vw", maxHeight: "85vh",
              width: "auto", height: "auto", border: `1px solid ${C.line}`,
              boxShadow: MODAL_SHADOW, objectFit: "contain", borderRadius: MODAL_RADIUS,
            }} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(content, document.getElementById("root") || document.body);
}
