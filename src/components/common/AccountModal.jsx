// Modal ganti, tambah, dan edit akun trading (nama + catatan rules).
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { useTheme, SANS } from "../../theme/tokens.js";

export default function AccountModal({ open, onClose, accounts, activeId, allTrades, onSelect, onSave, onDelete }) {
  const C = useTheme();
  const [draft, setDraft] = useState(null);
  useEffect(() => { if (!open) setDraft(null); }, [open]);
  if (!open) return null;

  const btn = {
    padding: "10px 12px", border: `1px solid ${C.line}`, background: "transparent",
    color: C.ink, fontFamily: SANS, fontSize: 13, fontWeight: 600, cursor: "pointer",
  };
  const input = {
    width: "100%", boxSizing: "border-box", background: "transparent", border: `1px solid ${C.line}`,
    color: C.ink, fontFamily: SANS, fontSize: 16, padding: 10, margin: "6px 0 14px", borderRadius: 0,
  };
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));
  const used = draft?.id && allTrades.some((t) => (t.accountId || "main") === draft.id);

  function save() {
    onSave({ ...draft, name: draft.name.trim(), alertDays: Math.max(1, parseInt(draft.alertDays, 10) || 3) });
    setDraft(null);
  }

  return createPortal(
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 65, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} style={{ width: "100%", maxWidth: 380, maxHeight: "80vh", overflowY: "auto", background: C.paper, border: `1px solid ${C.line}`, padding: 20, color: C.ink, fontFamily: SANS }}>
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
          {draft ? (draft.id ? "Edit Account" : "New Account") : "Trading Accounts"}
        </div>
        {draft ? (
          <>
            <label style={{ fontSize: 12, color: C.muted }}>Name
              <input style={input} value={draft.name} onChange={(e) => set("name", e.target.value)} placeholder="FTMO 10K" />
            </label>
            <label style={{ fontSize: 12, color: C.muted }}>Rules notes
              <textarea style={{ ...input, resize: "vertical" }} rows={5} value={draft.rules} onChange={(e) => set("rules", e.target.value)} placeholder="Max daily loss, max drawdown, ..." />
            </label>
            <label style={{ fontSize: 12, color: C.muted }}>Losing streak warning (days)
              <input style={input} type="number" min="1" value={draft.alertDays} onChange={(e) => set("alertDays", e.target.value)} />
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <button type="button" style={{ ...btn, flex: 1 }} onClick={() => setDraft(null)}>Cancel</button>
              <button type="button" style={{ ...btn, flex: 1, background: C.btnAccent, color: "#fff" }} disabled={!draft.id && !draft.name.trim()} onClick={save}>Save</button>
            </div>
            {draft.id && accounts.length > 1 && draft.id !== "main" && !used && (
              <button type="button" style={{ ...btn, width: "100%", marginTop: 10, color: C.rustRed }} onClick={() => { onDelete(draft.id); setDraft(null); }}>Delete account</button>
            )}
          </>
        ) : (
          <>
            {accounts.map((a) => (
              <div key={a.id} style={{ display: "flex", gap: 8, marginBottom: 8 }}>
                <button type="button" style={{ ...btn, flex: 1, textAlign: "left", borderColor: a.id === activeId ? C.btnAccent : C.line }} onClick={() => onSelect(a.id)}>
                  {a.name || "Unnamed"}{a.id === activeId ? " (active)" : ""}
                </button>
                <button type="button" style={btn} onClick={() => setDraft({ alertDays: 3, rules: "", ...a })}>Edit</button>
              </div>
            ))}
            <button type="button" style={{ ...btn, width: "100%", marginTop: 6 }} onClick={() => setDraft({ name: "", rules: "", alertDays: 3 })}>+ Add account</button>
          </>
        )}
      </div>
    </div>,
    document.getElementById("root") || document.body
  );
}
