// src/styles/desktop.js
// Desktop memakai tampilan yang sama dengan mobile. Di layar lebar,
// seluruh app (#root) dibungkus jadi "layar HP" yang mengambang di
// tengah background hitam pudar.
export function getDesktopStyles(C, SANS) {
  return `
    .app-shell { display: flex; flex-direction: column; }
    .period-filter-header { flex-shrink: 0; padding: 14px 16px 12px; }

    @media (min-width: 821px) and (min-height: 360px) {
      html, body {
        height: 100%;
        background: #0a0a0a !important;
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
        overflow: hidden;
        transform: translateZ(0);
        background: ${C.bg};
        box-shadow:
          0 0.5px 1px rgba(0,0,0,0.05),
          0 1px 2px rgba(0,0,0,0.05),
          0 2px 4px rgba(0,0,0,0.05),
          0 4px 8px rgba(0,0,0,0.05),
          0 8px 16px rgba(0,0,0,0.05),
          0 16px 32px rgba(0,0,0,0.05),
          0 32px 64px rgba(0,0,0,0.05);
      }
      .app-root { height: 100% !important; }
      .orientation-lock-overlay { display: none !important; }
    }
  `;
}
