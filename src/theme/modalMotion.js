// ============================================================================
// theme/modalMotion.js
// -----------------------------------------------------------------------------
// Satu sumber untuk tampilan + animasi SEMUA popup (gaya dashboard modern ala
// Cloudflare): latar belakang langsung ter-blur + redup, kartu muncul dengan
// fade + naik sedikit + scale halus, keluar lebih cepat dari masuknya.
// Ubah angka di sini -> semua popup ikut berubah.
// ============================================================================

// Kurva ease-out tegas: cepat di awal, mendarat halus (terasa "snappy").
export const EASE_OUT = [0.2, 0.8, 0.2, 1];
// Kurva keluar: ringan dan cepat.
export const EASE_IN = [0.4, 0, 1, 1];

export const BACKDROP_BG = "rgba(0,0,0,0.45)";
export const BLUR_PX = 8;

// Props motion untuk lapisan latar. Blur dibuat TETAP (di backdropStyle) dan
// yang dianimasikan hanya opacity-nya -> jalan di GPU, jauh lebih mulus
// daripada menganimasikan nilai blur lewat JS.
export const backdropMotion = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: { opacity: 0, transition: { duration: 0.12, ease: "easeIn" } },
};

// Props motion untuk kartu popup.
// PENTING: transform dianimasikan sebagai SATU string (bukan y/scale terpisah)
// supaya jalan lewat Web Animations API di GPU/compositor -> tidak tersendat
// walau main thread sedang sibuk (render React, Firebase, dll).
// Kurva masuk punya overshoot sangat kecil (y2 > 1) -> terasa seperti spring.
export const EASE_SPRING = [0.22, 1.25, 0.36, 1];
export const cardMotion = {
  initial: { opacity: 0, transform: "translateY(10px) scale(0.97)" },
  animate: {
    opacity: 1, transform: "translateY(0px) scale(1)",
    transition: {
      opacity: { duration: 0.18, ease: "easeOut" },
      transform: { duration: 0.34, ease: EASE_SPRING },
    },
  },
  exit: {
    opacity: 0, transform: "translateY(4px) scale(0.985)",
    transition: { duration: 0.13, ease: EASE_IN },
  },
};

// Gaya overlay penuh layar; z = zIndex, pad = jarak tepi layar.
export const backdropStyle = (z, pad = 20) => ({
  position: "fixed", inset: 0, zIndex: z,
  display: "flex", alignItems: "center", justifyContent: "center",
  padding: pad, boxSizing: "border-box",
  background: BACKDROP_BG,
  backdropFilter: `blur(${BLUR_PX}px)`,
  WebkitBackdropFilter: `blur(${BLUR_PX}px)`,
  willChange: "opacity",
});

export const MODAL_RADIUS = 12;   // sudut kartu popup
export const CONTROL_RADIUS = 8;  // sudut tombol/input di dalam popup
export const MODAL_SHADOW = "0 24px 64px rgba(0,0,0,0.55), 0 2px 8px rgba(0,0,0,0.35)";
