// src/styles/mobile.js
// Mobile layout — dipakai di SEMUA ukuran layar (desktop memakai tampilan
// yang sama di dalam frame HP, lihat src/styles/desktop.js).
export function getMobileStyles(C) {
  return `
      .app-root {
        display: flex; flex-direction: column;
        height: var(--app-vh, 100dvh); overflow: hidden;
        --topbar-h: 62px;
      }
      .app-shell {
        flex: 1; min-height: 0; height: auto;
        flex-direction: column;
      }
      .desktop-topbar { display: none; }
      .mobile-topbar {
        display: flex; position: static; flex-shrink: 0;
        justify-content: space-between; align-items: center;
        background: ${C.bg}; padding: 14px 16px; border-bottom: 1px solid ${C.line};
      }
      .perf-marquee {
        display: block; position: static; flex-shrink: 0;
        overflow: hidden; white-space: nowrap;
        background: ${C.bg}; border-bottom: 1px solid ${C.line};
        padding: 6px 0;
        contain: layout paint style;
      }
      .perf-marquee-track {
        display: inline-flex; width: max-content;
        animation: perf-marquee-scroll 32s linear infinite;
        will-change: transform;
        backface-visibility: hidden;
      }
      @keyframes perf-marquee-scroll {
        from { transform: translateX(0); }
        to { transform: translateX(-50%); }
      }
      /* Animasi masuk tiap halaman (dipakai RevealItem): naik tipis + membesar + fade.
         Hanya transform dan opacity (GPU), tanpa fill-mode forwards supaya tidak ada
         transform yang tersisa setelah selesai. Jeda per item diatur dari RevealItem.jsx. */
      .reveal-in {
        animation:
          reveal-pop 420ms cubic-bezier(0.22, 1, 0.36, 1) backwards,
          reveal-fade 260ms cubic-bezier(0.22, 1, 0.36, 1) backwards;
        will-change: transform, opacity;
      }
      @keyframes reveal-pop { from { transform: translate3d(0, 8px, 0) scale(0.96); } }
      @keyframes reveal-fade { from { opacity: 0; } }
      .main-area {
        flex: 1; min-height: 0; height: auto; overflow-y: auto;
        padding: 16px; max-width: 100%; margin-left: 0; margin-right: 0;
      }
      .bottom-nav {
        display: flex; position: relative; flex-shrink: 0;
        background: ${C.bg}; border-top: 1px solid ${C.line};
        justify-content: center; padding: 10px 16px 8px;
      }
      .bottom-nav .rubber-segment { display: grid; width: 100%; }
      .app-footer-mobile {
        display: block; text-align: center; font-size: 11px; color: ${C.faint};
        opacity: 0.7; margin-top: 32px; padding-bottom: 8px;
      }
      .chat-mode .main-area { padding: 0 16px 0; }
  `;
}
