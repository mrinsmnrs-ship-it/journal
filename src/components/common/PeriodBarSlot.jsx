// src/components/common/PeriodBarSlot.jsx
// Membungkus filter periode (All / Week / Month / Year) supaya muncul dan
// hilang dengan animasi "nyembul" hanya saat masuk atau keluar dari Log Trade.
// Pindah History <-> Dashboard: `show` tetap true, jadi tidak ada animasi.
//
// Animasi sengaja hanya memakai transform + opacity lewat CSS (jalan di
// compositor/GPU), jadi tetap mulus walau main thread sedang sibuk memuat
// Dashboard. Tinggi tidak dianimasikan: ruangnya langsung ada/hilang, dan
// itu tertutup oleh animasi geser halaman di bawahnya.
import React, { useState } from "react";

const CSS = `
  .pbar-slot { flex-shrink: 0; position: relative; z-index: 20; }
  .pbar-slot--leaving { height: 0; }
  .pbar-slot--leaving .pbar-body { position: absolute; top: 0; left: 0; right: 0; pointer-events: none; }
  .pbar-body { transform-origin: 50% 0; backface-visibility: hidden; }
  .pbar-body--in { animation: pbar-in 380ms both; }
  .pbar-body--out { animation: pbar-out 200ms cubic-bezier(.4, 0, 1, 1) both; }
  @keyframes pbar-in {
    0%   { opacity: 0; transform: translate3d(0, -4px, 0) scale(.96); animation-timing-function: cubic-bezier(.2, .8, .2, 1); }
    60%  { opacity: 1; transform: translate3d(0, 0, 0) scale(1.006); animation-timing-function: ease-in-out; }
    100% { opacity: 1; transform: translate3d(0, 0, 0) scale(1); }
  }
  @keyframes pbar-out {
    to { opacity: 0; transform: translate3d(0, -4px, 0) scale(.96); }
  }
  @media (prefers-reduced-motion: reduce) {
    .pbar-body--in, .pbar-body--out { animation-duration: 1ms; }
  }
`;

export default function PeriodBarSlot({ show, children }) {
  const [prev, setPrev] = useState(show);
  const [anim, setAnim] = useState(""); // "in" | "out" | ""
  if (show !== prev) {
    setPrev(show);
    setAnim(show ? "in" : "out");
  }
  if (!show && anim !== "out") return null;

  return (
    <div className={show ? "pbar-slot" : "pbar-slot pbar-slot--leaving"}>
      <style>{CSS}</style>
      <div
        className={anim ? `pbar-body pbar-body--${anim}` : "pbar-body"}
        onAnimationEnd={(e) => { if (e.target === e.currentTarget) setAnim(""); }}
      >
        {children}
      </div>
    </div>
  );
}
