// src/components/RevealItem.jsx
// Animasi masuk halaman gaya "pop": item membesar dan muncul (geser 8px, scale 0.96,
// fade) saat halaman dibuka. Dipakai di SEMUA halaman supaya efeknya seragam.
// Hanya animasi masuk: tidak ada efek saat scroll (tidak hilang/muncul lagi).
// Keyframes ada di styles/mobile.js (.reveal-in).
import React, { useLayoutEffect, useRef } from "react";

export default function RevealItem({ children }) {
  const boxRef = useRef(null);
  const innerRef = useRef(null);

  // Layout effect: dipasang SEBELUM frame pertama digambar, jadi tidak ada kedipan.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    // Jeda mengikuti posisi: item paling atas muncul duluan.
    const rootTop = box.closest(".main-area")?.getBoundingClientRect().top ?? 0;
    const top = box.getBoundingClientRect().top - rootTop;
    inner.style.animationDelay = `${Math.min(Math.max(top, 0) / 80, 6) * 0.05}s`;
    inner.classList.add("reveal-in");
  }, []);

  return (
    <div ref={boxRef} style={{ minWidth: 0 }}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
