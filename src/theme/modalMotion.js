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
// Transform dianimasikan sebagai SATU string lewat keyframe -> jalan di GPU
// (Web Animations API), tidak tersendat walau main thread sibuk.
//
// BOUNCE = kekuatan pantulan. 0 = tanpa pantulan, 1 = halus (default),
// 1.5 = jelas terlihat, 2+ = berlebihan/norak.
export const BOUNCE = 1;

const B = BOUNCE;
export const cardMotion = {
  initial: { opacity: 0, transform: "translateY(16px) scale(0.94)" },
  animate: {
    opacity: 1,
    transform: [
      "translateY(16px) scale(0.94)",                                   // mulai
      `translateY(${-3 * B}px) scale(${1 + 0.016 * B})`,                // melewati target
      `translateY(${1 * B}px) scale(${1 - 0.004 * B})`,                 // memantul balik
      "translateY(0px) scale(1)",                                       // mendarat
    ],
    transition: {
      opacity: { duration: 0.2, ease: "easeOut" },
      transform: {
        duration: 0.5,
        times: [0, 0.5, 0.78, 1],
        ease: [[0.2, 0.8, 0.3, 1], "easeInOut", "easeInOut"],
      },
    },
  },
  exit: {
    opacity: 0, transform: "translateY(6px) scale(0.97)",
    transition: { duration: 0.14, ease: EASE_IN },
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
