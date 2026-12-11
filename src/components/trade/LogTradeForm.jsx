// src/components/trade/LogTradeForm.jsx
import React, { useEffect, useRef, useState } from "react";
import { Plus, X, Lock } from "lucide-react";
import { useTheme, SANS } from "../../theme/tokens.js";
import Field from "../common/Field.jsx";
import RubberSegment from "../RubberSegment.jsx";
import ScrubField from "../ScrubField.jsx";
import { todayISO } from "../../utils/date.js";
import SlideCommit from "../SlideCommit.jsx";
import RiskRPanel from "./RiskRPanel.jsx";
import RevealItem from "../RevealItem.jsx";
import "./controls.css";

const SYMBOLS = ["NASDAQ", "S&P"];
const RULES = ["Yes", "No"];
const SEG_ITEMS = (list) => list.map((v) => ({ value: v, label: v }));

// Hari terakhir form di-set otomatis ke hari ini (supaya tiap buka di hari baru,
// tanggalnya langsung hari itu, tapi pindah tab di hari yang sama tidak mereset).
let lastAutoDate = null;

// "2026-12-10" -> { y: 2026, m: 12, d: 10, days: 31, monthLabel: "Dec 2026" }
function parseDate(iso) {
  const [y, m, d] = (iso || todayISO()).split("-").map(Number);
  const days = new Date(y, m, 0).getDate();
  const monthLabel = new Date(y, m - 1, 1).toLocaleString("en-US", { month: "short" }) + " " + y;
  return { y, m, d, days, monthLabel };
}

export default function LogTradeForm({ account, form, updateForm, toggleEmotion, handleSave, canSave, onAddImages, onRemoveImage, imageUploading, isLoggedIn = true, onRequestLogin, editing = null, onCancelEdit }) {
  const C = useTheme();
  const fileInputRef = useRef(null);

  // Lebar tombol slide mengikuti lebar form (SlideCommit butuh angka px).
  const slideWrapRef = useRef(null);
  const [slideW, setSlideW] = useState(320);
  // Form di-reset setelah save, jadi slider ditahan tetap aktif sampai animasi "Saved" selesai.
  const [locked, setLocked] = useState(false);
  useEffect(() => {
    const el = slideWrapRef.current;
    if (!el) return;
    const measure = () => setSlideW(Math.max(200, el.offsetWidth));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isLoggedIn]);

  // Tanggal otomatis hari ini setiap hari baru / saat app dibuka.
  useEffect(() => {
    const today = todayISO();
    if (!editing && lastAutoDate !== today) {
      lastAutoDate = today;
      updateForm("date", today);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Segmented control selalu punya 1 pilihan aktif, jadi kalau masih kosong
  // (form baru / habis save) otomatis diisi pilihan pertama / default.
  useEffect(() => {
    if (!isLoggedIn) return;
    if (!form.direction) updateForm("direction", "Long");
    if (!form.symbol || (!editing && !SYMBOLS.includes(form.symbol))) updateForm("symbol", SYMBOLS[0]);
    if (!RULES.includes(form.rules)) updateForm("rules", "Yes");
  }, [isLoggedIn, form.direction, form.symbol, form.rules]); // eslint-disable-line react-hooks/exhaustive-deps

  const dt = parseDate(form.date);
  // Trade lama dengan simbol lain tetap dipertahankan saat diedit.
  const symbols = editing && form.symbol && !SYMBOLS.includes(form.symbol) ? [...SYMBOLS, form.symbol] : SYMBOLS;
  const pad = (n) => String(n).padStart(2, "0");
  const segStyle = {
    equalSlots: false, size: "md", radius: 0, trackColor: "#1c1c1c",
    thumbColor: C.ink, textColor: C.ink, activeTextColor: C.bg,
  };

  if (!isLoggedIn) {
    return (
      <div style={{
        background: C.paperSoftLight, borderRadius: 0, padding: "48px 24px", width: "100%",
        maxWidth: "100%", boxSizing: "border-box",
        display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: 14,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 0, background: C.paperSoft,
          display: "flex", alignItems: "center", justifyContent: "center", border: `1px solid ${C.edge}`,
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
            cursor: "pointer",
          }}
        >
          Log In / Sign Up
        </button>
      </div>
    );
  }

  return (
    <div className="log-trade" style={{ "--edge": C.edge, background: C.paperSoftLight, borderRadius: 0, padding: "24px 16px", width: "100%", maxWidth: "100%", boxSizing: "border-box", fontSize: 16 }}>
      {account && (account.name || account.rules) && (
        <div style={{ padding: "0 0 14px", borderBottom: `1px solid ${C.line}`, fontFamily: SANS }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{account.name}</div>
          {account.rules && (
            <div style={{ fontSize: 12.5, color: C.muted, marginTop: 5, whiteSpace: "pre-wrap", lineHeight: 1.5 }}>{account.rules}</div>
          )}
        </div>
      )}
      {editing && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "0 4px 12px", borderBottom: `1px solid ${C.line}`, fontFamily: SANS }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.ink }}>Editing {editing.symbol} · {editing.date}</div>
          <button type="button" onClick={onCancelEdit} style={{ background: "transparent", border: `1px solid ${C.edge}`, color: C.muted, fontFamily: SANS, fontSize: 12, padding: "6px 12px", cursor: "pointer" }}>Cancel</button>
        </div>
      )}
      {/* Daftar baris: label kiri, isian kanan, garis bawah (gaya Summary dashboard) */}
      <div style={{ marginTop: 4 }}>
      <Field label="Date" row>
        {/* Bulan terkunci (bulan ini), cuma angka tanggal yang digeser */}
        <span className="ctl-wrap" style={{ color: C.inputText, fontFamily: SANS }}>
          <ScrubField
            label={dt.monthLabel}
            suffix=""
            value={dt.d}
            min={1}
            max={dt.days}
            step={1}
            fineMultiplier={1}
            sensitivity={8}
            accent={C.ink}
            chipColor="#1c1c1c"
            onChange={(v) => updateForm("date", `${dt.y}-${pad(dt.m)}-${pad(Math.round(v))}`)}
          />
        </span>
      </Field>
      <Field label="Symbol" row>
        <div className="ctl-wrap">
          <RubberSegment
            items={SEG_ITEMS(symbols)}
            value={symbols.includes(form.symbol) ? form.symbol : symbols[0]}
            onChange={(v) => updateForm("symbol", v)}
            aria-label="Symbol"
            {...segStyle}
          />
        </div>
      </Field>
      <Field label="Direction" row>
        <div className="ctl-wrap">
          <RubberSegment
            items={SEG_ITEMS(["Long", "Short"])}
            value={form.direction || "Long"}
            onChange={(v) => updateForm("direction", v)}
            aria-label="Direction"
            {...segStyle}
          />
        </div>
      </Field>
      <Field label="Followed Rules?" row>
        <div className="ctl-wrap">
          <RubberSegment
            items={SEG_ITEMS(RULES)}
            value={RULES.includes(form.rules) ? form.rules : "Yes"}
            onChange={(v) => updateForm("rules", v)}
            aria-label="Followed Rules?"
            {...segStyle}
          />
        </div>
      </Field>
      <RiskRPanel form={form} updateForm={updateForm} />
      </div>
      <Field label="Notes" stacked row>
        <textarea
          placeholder="Additional notes..."
          value={form.notes}
          onChange={(e) => updateForm("notes", e.target.value)}
          rows={3}
          style={{
            width: "100%", boxSizing: "border-box", background: "transparent",
            border: "none", borderRadius: 0, padding: "0 2px",
            color: C.inputText, fontFamily: SANS, fontSize: 15, outline: "none",
            boxShadow: "none", resize: "none",
          }}
        />
      </Field>
      <RevealItem once>
        <div style={{ marginTop: 20, marginBottom: 22, marginLeft: -5, marginRight: -5, display: "flex", flexWrap: "wrap" }}>
          {(form.images || []).map((src, i) => (
            <div key={i} style={{ width: "25%", boxSizing: "border-box", padding: "0 5px 10px" }}>
              <div style={{ position: "relative", width: "100%", aspectRatio: "1" }}>
                <img src={src} alt="" style={{
                  width: "100%", height: "100%", objectFit: "cover", border: `1px solid ${C.edge}`, borderRadius: 0,
                  display: "block",
                }} />
                <button
                  type="button"
                  onClick={() => onRemoveImage(i)}
                  aria-label="Remove image"
                  style={{
                    position: "absolute", top: -7, right: -7, width: 20, height: 20, borderRadius: 0,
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
                  width: "100%", aspectRatio: "1", border: `1px dashed ${C.edge}`, borderRadius: 0,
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
      </RevealItem>
      <RevealItem once>
        <div ref={slideWrapRef} style={{ width: "100%" }}>
          <SlideCommit
            className="slide-commit--save"
            label={editing ? "Slide to update" : "Slide to save"}
            doneLabel={editing ? "Updated" : "Saved"}
            errorLabel="Save failed"
            width={slideW}
            height={56}
            radius={0}
            trackColor="#1c1c1c"
            handleColor="#ffffff"
            successColor={C.btnAccent}
            dangerColor={C.rustRed}
            disabled={!canSave && !locked}
            onConfirm={async () => {
              setLocked(true);
              try { await handleSave(); } catch (e) { setLocked(false); throw e; }
            }}
            onDone={() => setTimeout(() => setLocked(false), 1700)}
          />
        </div>
      </RevealItem>
          </div>
  );
}
