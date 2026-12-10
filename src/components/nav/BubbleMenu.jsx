// Menu bubble: tombol di topbar + pill yang muncul memantul satu per satu.
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { gsap } from "gsap";
import "./BubbleMenu.css";

const STAGGER = 0.12;
const DURATION = 0.5;

export default function BubbleMenu({ items, activeKey, onSelect, actions = [] }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const toggleRef = useRef(null);
  const overlayRef = useRef(null);

  function toggle() {
    if (!open) setMounted(true);
    setOpen(!open);
  }

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!mounted || !overlay) return;
    const pills = overlay.querySelectorAll(".bm-pill");
    const labels = overlay.querySelectorAll(".bm-label");
    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1;
    gsap.killTweensOf([overlay, ...pills, ...labels]);

    if (open) {
      gsap.to(overlay, { opacity: 1, duration: 0.2 * speed });
      gsap.set(pills, { scale: 0 });
      gsap.set(labels, { y: 24, autoAlpha: 0 });
      pills.forEach((pill, i) => {
        const delay = Math.max(0, i * STAGGER + gsap.utils.random(-0.05, 0.05)) * speed;
        gsap.timeline({ delay })
          .to(pill, { scale: 1, duration: DURATION * speed, ease: "back.out(1.5)" })
          .to(labels[i], { y: 0, autoAlpha: 1, duration: DURATION * speed, ease: "power3.out" }, `-=${DURATION * 0.9 * speed}`);
      });
    } else {
      gsap.to(labels, { y: 24, autoAlpha: 0, duration: 0.2 * speed, ease: "power3.in" });
      gsap.to(pills, { scale: 0, duration: 0.2 * speed, ease: "power3.in" });
      gsap.to(overlay, { opacity: 0, duration: 0.25 * speed, onComplete: () => setMounted(false) });
    }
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
        <nav ref={overlayRef} className="bm-overlay" aria-label="Navigasi">
          {items.map((item) => (
            <button
              key={item.key}
              type="button"
              className="bm-pill"
              aria-current={activeKey === item.key ? "page" : undefined}
              onClick={() => { onSelect(item.key); setOpen(false); }}
            >
              <span className="bm-label">{item.label}</span>
            </button>
          ))}
          {actions.map((a) => (
            <button
              key={a.key}
              type="button"
              className="bm-pill"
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
