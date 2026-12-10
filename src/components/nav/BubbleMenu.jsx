// Menu bubble: tombol di topbar + pill yang muncul berurutan.
// Animasi sekarang murni CSS (lihat BubbleMenu.css): lebih ringan dan tidak lag di HP.
import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import "./BubbleMenu.css";

const EXIT_MS = 150; // samakan dengan durasi animasi keluar di CSS

export default function BubbleMenu({ items, activeKey, onSelect, actions = [] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const toggleRef = useRef(null);

  function toggle() {
    if (!open) setMounted(true);
    setOpen(!open);
  }

  // Setelah animasi keluar selesai, lepas overlay dari DOM.
  useEffect(() => {
    if (open || !mounted) return;
    const t = setTimeout(() => setMounted(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open, mounted]);

  // Ketuk di luar pill (latar atau topbar) atau tekan Esc untuk menutup.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (toggleRef.current.contains(e.target) || e.target.closest(".bm-pill")) return;
      setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={toggleRef}
        type="button"
        className={`bm-toggle${open ? " open" : ""}${mounted ? " is-active" : ""}`}
        onClick={toggle}
        aria-label="Menu"
        aria-expanded={open}
      >
        <span className="bm-line" />
        <span className="bm-line" />
      </button>

      {mounted && createPortal(
        <nav className={`bm-overlay ${open ? "bm-in" : "bm-out"}`} aria-label="Navigasi">
          {items.map((item, i) => (
            <button
              key={item.key}
              type="button"
              className="bm-pill"
              style={{ "--i": i }}
              aria-current={activeKey === item.key ? "page" : undefined}
              onClick={() => { onSelect(item.key); setOpen(false); }}
            >
              <span className="bm-label">{item.label}</span>
            </button>
          ))}
          {actions.map((a, i) => (
            <button
              key={a.key}
              type="button"
              className="bm-pill"
              style={{ "--i": items.length + i }}
              onClick={() => { setOpen(false); a.onClick?.(); }}
            >
              <span className="bm-label">{a.label}</span>
            </button>
          ))}
        </nav>,
        document.querySelector(".app-root")
      )}
    </>
  );
}
