// src/components/common/LoadingScreen.jsx
// Full-screen loading indicator memakai LatticeLoader (grid titik beranimasi)
// di atas background hitam, supaya tampilan pertama (sebelum auth/data siap)
// tetap senada dengan aplikasinya.
import React from "react";
import LatticeLoader from "./LatticeLoader.jsx";
import { SANS } from "../../theme/tokens.js";

export default function LoadingScreen() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "#000000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: SANS,
        color: "#eaeaea",
        zIndex: 9999,
      }}
    >
      <LatticeLoader
        label="Loading"
        pattern="orbit"
        grid={3}
        shape="round"
        color="#eaeaea"
        cellSize={8}
        gap={3}
        fontSize={16}
        showTimer={false}
      />
    </div>
  );
}
