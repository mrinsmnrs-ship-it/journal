// ============================================================================
// components/common/AuthParts.jsx
// -----------------------------------------------------------------------------
// Potongan yang dipakai bersama oleh LoginModal dan ResetModal:
// logo Google / Apple, provider Firebase, CSS halaman auth, dan pesan error.
// Warna mengikuti kontrol lain di app: abu gelap (#1c1c1c) + aksen putih.
// ============================================================================
import { GoogleAuthProvider, OAuthProvider } from "firebase/auth";
import { Loader2 } from "lucide-react";

export const RADIUS = 12;
export const TRACK = "#1c1c1c";        // abu gelap yang sama dengan tombol/segment lain
export const TRACK_HOVER = "#242424";

export const PROVIDERS = {
  google: {
    label: "Google",
    id: "google.com",
    make: () => {
      const p = new GoogleAuthProvider();
      p.setCustomParameters({ prompt: "select_account" });
      return p;
    },
  },
  apple: {
    label: "Apple",
    id: "apple.com",
    make: () => {
      const p = new OAuthProvider("apple.com");
      p.addScope("email");
      p.addScope("name");
      return p;
    },
  },
};

export function GoogleLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

export function AppleLogo({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ display: "block", flexShrink: 0 }}>
      <path
        fill="currentColor"
        d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701"
      />
    </svg>
  );
}

export function ProviderLogo({ name, size = 20 }) {
  return name === "apple" ? <AppleLogo size={size} /> : <GoogleLogo size={size} />;
}

export function Spinner({ size = 18 }) {
  return <Loader2 size={size} className="auth-spin" aria-hidden="true" />;
}

// Animasi masuk/keluar halaman auth (Sign in, Sign up, Reset): fade + naik
// sedikit + scale halus. Tidak ada geseran ke samping.
export const PAGE_EASE = [0.22, 1, 0.36, 1];
export const pageMotion = {
  initial: { opacity: 0, y: 12, scale: 0.985 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.28, ease: PAGE_EASE } },
  exit: { opacity: 0, y: 6, scale: 0.99, transition: { duration: 0.16, ease: "easeIn" } },
};

// CSS halaman auth. Tanpa bayangan/blur; fokus pakai border terang (bukan biru).
export function authCss(C) {
  return `
    .auth-spin { animation: auth-spin 0.8s linear infinite; }
    @keyframes auth-spin { to { transform: rotate(360deg); } }

    .auth-input::placeholder { color: ${C.faint}; }
    .auth-input {
      outline: none; box-shadow: none; transition: border-color .12s ease;
      -webkit-appearance: none; appearance: none; color-scheme: dark;
      background-clip: border-box;
    }
    .auth-input:hover { border-color: #444 !important; }
    .auth-input:focus { border-color: ${C.ink} !important; }
    /* Autofill browser: jangan cat latar sendiri (itu yang bikin sudut kolom
       terlihat tebal/berwarna). Latar dipertahankan lewat transisi yang tertunda. */
    .auth-input:-webkit-autofill,
    .auth-input:-webkit-autofill:hover,
    .auth-input:-webkit-autofill:focus {
      -webkit-text-fill-color: ${C.ink};
      caret-color: ${C.ink};
      transition: background-color 600000s 0s, color 600000s 0s, border-color .12s ease;
    }

    .auth-btn { transition: background-color .12s ease, opacity .12s ease; }
    .auth-btn:disabled { cursor: not-allowed; }
    .auth-btn:focus-visible, .auth-link:focus-visible { outline: 2px solid ${C.ink}; outline-offset: 2px; }
    .auth-secondary:hover:not(:disabled) { background: ${TRACK_HOVER} !important; }
    .auth-primary:hover:not(:disabled) { opacity: .9; }

    .auth-link { transition: opacity .12s ease; }
    .auth-link:hover { opacity: .75; }

    @media (prefers-reduced-motion: reduce) { .auth-spin { animation-duration: 2s; } }
  `;
}

// Pesan error untuk login lewat Google / Apple.
export const SILENT_SOCIAL_ERRORS = ["auth/popup-closed-by-user", "auth/cancelled-popup-request", "auth/user-cancelled"];

export function socialError(code, label) {
  switch (code) {
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    case "auth/operation-not-allowed":
      return `${label} sign-in isn't enabled yet.`;
    case "auth/unauthorized-domain":
      return "This domain isn't authorized for sign-in yet.";
    case "auth/network-request-failed":
      return "Network error. Check your connection and try again.";
    case "auth/popup-blocked":
      return "The sign-in window was blocked. Allow pop-ups and try again.";
    case "auth/user-disabled":
      return "This account has been disabled.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a bit and try again.";
    default:
      return `Couldn't sign in with ${label}. Please try again.`;
  }
}
