// src/styles/desktop.js
// Desktop memakai tampilan yang sama dengan mobile. Di layar lebar,
// seluruh app (#root) dibungkus jadi "layar HP" yang mengambang di
// tengah background hitam pudar.
export function getDesktopStyles(C, SANS) {
  return `
    .app-shell { display: flex; flex-direction: column; }
    .period-filter-header { flex-shrink: 0; padding: 14px 16px 12px; }

    @media (min-width: 821px) and (min-height: 600px) {
      html, body {
        height: 100%;
        background:
          radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.05), transparent 60%),
          #070707 !important;
      }
      body {
        display: flex; align-items: center; justify-content: center;
        overflow: hidden;
      }
      #root {
        --app-vh: min(860px, calc(100vh - 48px));
        position: relative;
        width: 400px;
        height: var(--app-vh);
        min-height: 0 !important;
        border-radius: 44px;
        overflow: hidden;
        transform: translateZ(0);
        background: ${C.bg};
        border: 1px solid rgba(255,255,255,0.10);
        box-shadow:
          0 0 0 10px #0d0d0d,
          0 0 0 11px rgba(255,255,255,0.06),
          0 40px 120px rgba(0,0,0,0.85);
      }
      .app-root { height: 100% !important; }
      .orientation-lock-overlay { display: none !important; }
    }
  `;
}
