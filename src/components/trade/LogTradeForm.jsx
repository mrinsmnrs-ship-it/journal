// src/components/trade/LogTradeForm.jsx
import React, { useRef } from "react";
import { Plus, X, Check, Lock, ChevronLeft, ChevronRight } from "lucide-react";
import { useTheme, SANS } from "../../theme/tokens.js";
import Field from "../common/Field.jsx";
import DateField from "../DateField.jsx";
import TagSelect from "../TagSelect.jsx";
import RiskRPanel from "./RiskRPanel.jsx";

export default function LogTradeForm({ account, form, updateForm, toggleEmotion, handleSave, canSave, symbolOptions, onAddSymbolOption, onDeleteSymbolOption, onAddImages, onRemoveImage, imageUploading, isLoggedIn = true, onRequestLogin }) {
  const C = useTheme();
  const fileInputRef = useRef(null);

  if (!isLoggedIn) {
    return (
      <div style={{
        background: C.paperSoftLight, borderRadius: 0, padding: "48px 24px", width: "100%",
        maxWidth: "100%", boxSizing: "border-box", border: `1px solid ${C.line}`, boxShadow: C.shadowCard,
        display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: "50%", background: C.paperSoft,
          display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${C.line}`,
        }}>
          <Lock size={20} color={C.faint} />
        </div>
        <div style={{ fontSize: 17, fontWeight: 700, color: C.ink, fontFamily: SANS }}>Log in to add a trade</div>
        <div style={{ fontSize: 13.5, color: C.muted, maxWidth: 320, lineHeight: 1.5, fontFamily: SANS }}>
          Create a free account or log in first so your trades are saved and synced to your journal.
        </div>
        <button
          type="button"
          onClick={onRequestLogin}
          style={{
            marginTop: 6, padding: "12px 28px", borderRadius: 0, border: "none",
            background: C.btnAccent, color: C.btnAccentTextActive, fontFamily: SANS, fontWeight: 700, fontSize: 14.5,
            cursor: "pointer", boxShadow: C.shadowCard,
          }}
        >
          Log In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div style={{ background: C.paperSoftLight, borderRadius: 0, padding: 24, width: "100%", maxWidth: "100%", boxSizing: "border-box", fontSize: 16 }}>
      {account && (account.name || account.rules) && (
        <div style={{ padding: "0 0 14px", borderBottom: `1px solid ${C.line}`, fontFamily: SANS }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{account.name}</div>
          {account.rules && (
            <div style={{ fontSize: 12.5, color: C.muted, marginTop: 5, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{account.rules}</div>
          )}
        </div>
      )}
      <Field label="Date">
        <DateField value={form.date} onChange={(d) => updateForm("date", d)} />
      </Field>
      <Field label="Symbol">
        <TagSelect
          value={form.symbol}
          onChange={(v) => updateForm("symbol", v)}
          options={symbolOptions}
          onAddOption={onAddSymbolOption}
          onDeleteOption={onDeleteSymbolOption}
          placeholder="EURUSD, XAUUSD, ..."
          uppercase
        />
      </Field>
      <Field label="Direction">
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <button
            type="button"
            onClick={() => updateForm("direction", form.direction === "Long" ? "Short" : "Long")}
            aria-label="Previous"
            style={{
              background: "transparent", border: "none", padding: 2, margin: 0,
              color: C.faint, cursor: "pointer", display: "flex", alignItems: "center",
            }}
          ><ChevronLeft size={16} /></button>
          <span style={{
            fontFamily: SANS, fontSize: 15, fontWeight: 600, color: C.inputText,
            minWidth: 46, textAlign: "center",
          }}>{form.direction}</span>
          <button
            type="button"
            onClick={() => updateForm("direction", form.direction === "Long" ? "Short" : "Long")}
            aria-label="Next"
            style={{
              background: "transparent", border: "none", padding: 2, margin: 0,
              color: C.faint, cursor: "pointer", display: "flex", alignItems: "center",
            }}
          ><ChevronRight size={16} /></button>
        </div>
      </Field>
      <RiskRPanel form={form} updateForm={updateForm} />
      <Field label="Followed Rules?">
        <div style={{ display: "flex", gap: 8 }}>
          {[["Yes", Check], ["No", X]].map(([value, Icon]) => {
            const on = form.rules === value;
            return (
              <button
                key={value} type="button" aria-label={value} aria-pressed={on}
                onClick={() => updateForm("rules", on ? "" : value)}
                style={{
                  width: 38, height: 32, display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${on ? C.ink : C.line}`, background: on ? C.ink : "transparent",
                  color: on ? C.bg : C.faint, cursor: "pointer", padding: 0,
                }}
              ><Icon size={16} /></button>
            );
          })}
        </div>
      </Field>
      <Field label="Notes" stacked>
        <textarea
          placeholder="Additional notes..."
          value={form.notes}
          onChange={(e) => updateForm("notes", e.target.value)}
          rows={3}
          style={{
            width: "100%", boxSizing: "border-box", background: "transparent",
            border: "none", borderRadius: 0, padding: 0,
            color: C.inputText, fontFamily: SANS, fontSize: 15, outline: "none",
            boxShadow: "none", resize: "none",
          }}
        />
      </Field>
      <div style={{ marginTop: 20, marginBottom: 22, marginLeft: -5, marginRight: -5, display: "flex", flexWrap: "wrap" }}>
        {(form.images || []).map((src, i) => (
          <div key={i} style={{ width: "25%", boxSizing: "border-box", padding: "0 5px 10px" }}>
            <div style={{ position: "relative", width: "100%", aspectRatio: "1" }}>
              <img src={src} alt="" style={{
                width: "100%", height: "100%", objectFit: "cover", border: `1px solid ${C.line}`, borderRadius: 0,
                display: "block",
              }} />
              <button
                type="button"
                onClick={() => onRemoveImage(i)}
                aria-label="Remove image"
                style={{
                  position: "absolute", top: -7, right: -7, width: 20, height: 20, borderRadius: "50%",
                  background: C.ink, color: C.paper, border: `1px solid ${C.paper}`,
                  display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0,
                }}
              ><X size={12} /></button>
            </div>
          </div>
        ))}
        {(form.images || []).length < 8 && (
          <div style={{ width: "25%", boxSizing: "border-box", padding: "0 5px 10px" }}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageUploading}
              aria-label="Add image"
              style={{
                width: "100%", aspectRatio: "1", border: `1px dashed ${C.line}`, borderRadius: 0,
                background: C.inputBg, color: C.muted, display: "flex", alignItems: "center", justifyContent: "center",
                cursor: imageUploading ? "wait" : "pointer",
              }}
            >
              <Plus size={22} />
            </button>
          </div>
        )}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => { onAddImages(e.target.files); e.target.value = ""; }}
          style={{ display: "none" }}
        />
      </div>
      <button
        type="button"
        onClick={handleSave}
        disabled={!canSave}
        style={{
          width: "100%", padding: "16px 0", borderRadius: 0, border: "none",
          background: canSave ? C.btnAccent : C.lineSoft,
          color: canSave ? C.btnAccentTextActive : C.faint,
          fontFamily: SANS, fontWeight: 700, fontSize: 17, cursor: canSave ? "pointer" : "not-allowed",
          boxShadow: canSave ? C.shadowCard : "none",
          transition: "background-color 0.15s ease, color 0.15s ease",
        }}
      >
        Save Trade
      </button>
          </div>
  );
}
