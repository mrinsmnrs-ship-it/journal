// Reset jurnal dengan kode konfirmasi yang dikirim ke email lewat EmailJS.
import { useState } from "react";
import { createPortal } from "react-dom";
import { useTheme, SANS } from "../../theme/tokens.js";

const FIELDS = [["serviceId", "Service ID"], ["templateId", "Template ID"], ["publicKey", "Public Key"]];

export default function ResetModal({ email, config, onClose, onSaveConfig, onReset }) {
  const C = useTheme();
  const [setup, setSetup] = useState(!config);
  const [draft, setDraft] = useState(config || { serviceId: "", templateId: "", publicKey: "" });
  const [sent, setSent] = useState(null);
  const [input, setInput] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const btn = {
    flex: 1, padding: "10px 0", border: `1px solid ${C.line}`, background: "transparent",
    color: C.ink, fontFamily: SANS, fontSize: 13, fontWeight: 600, cursor: "pointer",
  };
  const field = {
    width: "100%", boxSizing: "border-box", background: "transparent", border: `1px solid ${C.line}`,
    color: C.ink, fontFamily: SANS, fontSize: 16, padding: 10, margin: "6px 0 12px", borderRadius: 0,
  };

  async function run(task) {
    setBusy(true); setMessage("");
    try { await task(); } catch (err) { setMessage(err.message || "Something went wrong."); }
    setBusy(false);
  }

  const saveSetup = () => run(async () => {
    const clean = Object.fromEntries(FIELDS.map(([k]) => [k, draft[k].trim()]));
    if (Object.values(clean).some((v) => !v)) throw new Error("Fill in all three fields.");
    await onSaveConfig(clean);
    setSetup(false);
  });

  const sendCode = () => run(async () => {
    const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
    const res = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        service_id: config.serviceId, template_id: config.templateId, user_id: config.publicKey,
        template_params: { email, code },
      }),
    });
    if (!res.ok) throw new Error(`Email not sent: ${await res.text()}`);
    setSent({ code, expires: Date.now() + 10 * 60 * 1000, tries: 0 });
    setInput("");
    setMessage(`Code sent to ${email}. Valid for 10 minutes.`);
  });

  const confirm = () => run(async () => {
    if (Date.now() > sent.expires || sent.tries >= 5) {
      setSent(null);
      throw new Error("Code expired. Send a new one.");
    }
    if (input.trim() !== sent.code) {
      setSent({ ...sent, tries: sent.tries + 1 });
      throw new Error("Wrong code.");
    }
    await onReset();
    onClose();
  });

  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 65, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div role="dialog" aria-modal="true" style={{ width: "100%", maxWidth: 340, maxHeight: "85vh", overflowY: "auto", background: C.paper, border: `1px solid ${C.line}`, padding: 20, color: C.ink, fontFamily: SANS }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>{setup ? "Email Setup" : "Reset Journal"}</div>
        <div style={{ fontSize: 13, color: C.muted, lineHeight: 1.5, marginBottom: 14 }}>
          {setup ? "Enter your EmailJS details once." : "All trades and images will be permanently deleted."}
        </div>
        {setup && FIELDS.map(([key, label]) => (
          <label key={key} style={{ fontSize: 12, color: C.muted }}>{label}
            <input style={field} value={draft[key]} onChange={(e) => setDraft({ ...draft, [key]: e.target.value })} />
          </label>
        ))}
        {!setup && sent && (
          <input style={field} inputMode="numeric" maxLength={6} placeholder="6-digit code" value={input} onChange={(e) => setInput(e.target.value)} />
        )}
        {message && <div style={{ fontSize: 12, marginBottom: 12, lineHeight: 1.4 }}>{message}</div>}
        <div style={{ display: "flex", gap: 8 }}>
          <button type="button" style={btn} onClick={onClose}>Cancel</button>
          {setup ? (
            <button type="button" style={{ ...btn, background: C.btnAccent }} disabled={busy} onClick={saveSetup}>Save</button>
          ) : sent ? (
            <button type="button" style={{ ...btn, background: C.popupDangerRed }} disabled={busy || input.length !== 6} onClick={confirm}>Reset</button>
          ) : (
            <button type="button" style={{ ...btn, background: C.btnAccent }} disabled={busy} onClick={sendCode}>{busy ? "Sending..." : "Send code"}</button>
          )}
        </div>
        {!setup && (
          <button type="button" style={{ background: "transparent", border: "none", color: C.faint, fontSize: 11, marginTop: 12, padding: 0, cursor: "pointer" }} onClick={() => { setSetup(true); setSent(null); setMessage(""); }}>
            Change email settings
          </button>
        )}
      </div>
    </div>,
    document.getElementById("root") || document.body
  );
}
