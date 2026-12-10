// src/components/RevealItem.jsx
// Animasi scroll gaya "pop" dari React Bits Animated List: item membesar dan
// muncul saat masuk layar, mengecil saat keluar. Isi item tidak diubah, jadi
// geser-hapus dan buka detail trade tetap jalan.
import React, { useLayoutEffect, useRef } from "react";

// once: cukup muncul sekali, tidak menghilang lagi saat di-scroll (dipakai di form).
export default function RevealItem({ children, once = false }) {
  const boxRef = useRef(null);
  const innerRef = useRef(null);

  // Layout effect: posisi awal (tersembunyi) dipasang SEBELUM frame pertama digambar,
  // supaya item tidak sempat berkedip tampil penuh lalu mengecil sebelum animasi.
  useLayoutEffect(() => {
    const box = boxRef.current;
    const inner = innerRef.current;
    if (!box || !inner || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;

    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    const hide = (offset) => {
      inner.style.transform = `translate3d(0, ${offset}px, 0) scale(0.96)`;
      inner.style.opacity = "0";
    };
    hide(8);

    // Layer GPU hanya ada selama transisi, dilepas begitu selesai.
    const release = (e) => {
      if (e.target === inner && e.propertyName === "transform") inner.style.willChange = "";
    };
    inner.addEventListener("transitionend", release);
    inner.addEventListener("transitioncancel", release);

    let first = true;
    // Yang diamati kotak luar (tidak ikut bergerak) supaya tidak berkedip.
    const observer = new IntersectionObserver(
      ([entry]) => {
        // Saat pertama muncul, jeda mengikuti posisi: yang atas duluan.
        const top = entry.boundingClientRect.top - (entry.rootBounds?.top ?? 0);
        const delay = first ? Math.min(Math.max(top, 0) / 80, 6) * 0.05 : 0;
        first = false;
        inner.style.willChange = "transform, opacity";
        inner.style.transition = `transform 420ms ${ease} ${delay}s, opacity 260ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}s`;
        if (entry.intersectionRatio >= 0.35) {
          inner.style.transform = "";
          inner.style.opacity = "";
          if (once) observer.disconnect();
        } else {
          const above = entry.rootBounds && entry.boundingClientRect.top < entry.rootBounds.top;
          hide(above ? -8 : 8);
        }
      },
      { root: box.closest(".main-area"), threshold: [0, 0.35] }
    );
    observer.observe(box);
    return () => {
      observer.disconnect();
      inner.removeEventListener("transitionend", release);
      inner.removeEventListener("transitioncancel", release);
    };
  }, []);

  return (
    <div ref={boxRef} style={{ minWidth: 0 }}>
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
