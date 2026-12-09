import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import ErrorBoundary from "./ErrorBoundary.jsx";

// Cegah zoom (pinch di Safari, Ctrl + scroll, Ctrl + plus/minus/nol) dan salin teks.
// Zoom lewat menu browser tidak bisa dicegah dari kode web.
const stop = (e) => e.preventDefault();
["gesturestart", "gesturechange", "gestureend", "dragstart"].forEach((name) =>
  document.addEventListener(name, stop)
);
document.addEventListener("wheel", (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && ["+", "=", "-", "_", "0"].includes(e.key)) e.preventDefault();
});
const isField = (e) => /^(INPUT|TEXTAREA)$/.test(e.target?.tagName || "");
document.addEventListener("contextmenu", (e) => { if (!isField(e)) e.preventDefault(); });
document.addEventListener("copy", (e) => { if (!isField(e)) e.preventDefault(); });

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);
