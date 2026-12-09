// src/components/layout/Footer.jsx
// Footer/watermark ala web di bagian bawah setiap halaman, isinya nama
// brand app ini. Dirender sekali di App.jsx di dalam .main-area-inner,
// jadi otomatis muncul di bawah konten tab manapun yang lagi aktif
// (Log Trade / History / Dashboard), baik di mobile maupun desktop.
import React from "react";
import { useTheme, SANS } from "../../theme/tokens.js";

export default function Footer() {
  const C = useTheme();
  const year = new Date().getFullYear();
  return (
    <div
      className="app-footer"
      style={{
        textAlign: "center",
        fontSize: 10,
        color: C.faint,
        opacity: 0.6,
        fontFamily: SANS,
        flexShrink: 0,
        marginTop: -6,
        padding: "0 0 calc(8px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <span>&copy; {year} SSSS. All rights reserved.</span>
    </div>
  );
}
