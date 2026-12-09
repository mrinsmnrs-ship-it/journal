// ============================================================================
// theme/modalMotion.js
// -----------------------------------------------------------------------------
// Satu sumber untuk tampilan + animasi SEMUA popup (gaya dashboard modern ala
// Cloudflare): latar belakang langsung ter-blur + redup, kartu muncul dengan
// fade + naik sedikit + scale halus, keluar lebih cepat dari masuknya.
// Ubah angka di sini -> semua popup ikut berubah.
// ============================================================================

// Kurva "ease-out expo" lembut: cepat di awal, mendarat pelan.
export const EASE_OUT = [0.16, 1, 0.3, 1];
// Kurva keluar: mulai pelan lalu cepat, supaya popup menutup terasa ringan.
export const EASE_IN = [0.4, 0, 1, 1];

export const BACKDROP_BG = "rgba(0,0,0,0.5)";
export const BLUR_PX = 8;

const blur = (px) => `blur(${px}px)`;

// Props motion untuk lapisan latar (overlay). Sebar dengan {...backdropMotion}.
export const backdropMotion = {
  initial: { opacity: 0, backdropFilter: blur(0), WebkitBackdropFilter: blur(0) },
  animate: {
    opacity: 1, backdropFilter: blur(BLUR_PX), WebkitBackdropFilter: blur(BLUR_PX),
    transition: { duration: 0.28, ease: EASE_OUT },
  },
  exit: {
    opacity: 0, backdropFilter: blur(0), WebkitBackdropFilter: blur(0),
    transition: { duration: 0.18, ease: EASE_IN },
  },
};

// Props motion untuk kartu popup. Sebar dengan {...cardMotion}.
export const cardMotion = {
  initial: { opacity: 0, y: 14, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.34, ease: EASE_OUT } },
  exit: { opacity: 0, y: 6, scale: 0.985, transition: { duration: 0.16, ease: EASE_IN } },
};

// Gaya overlay penuh layar; z = zIndex, pad = jarak tepi layar.
export const backdropStyle = (z, pad = 20) => ({
  position: "fixed", inset: 0, zIndex: z,
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: pad, boxSizing: "border-box",
  background: BACKDROP_BG,
});

export const MODAL_RADIUS = 12;   // sudut kartu popup
export const CONTROL_RADIUS = 8;  // sudut tombol/input di dalam popup
export const MODAL_SHADOW = "0 24px 64px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.35)";
