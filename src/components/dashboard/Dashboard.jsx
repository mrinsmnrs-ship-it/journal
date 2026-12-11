// src/components/dashboard/Dashboard.jsx
// Performance dashboard: stat cards, equity curve, R-per-trade bar chart,
// symbol performance, and trade calendar heatmap.
// Shared between mobile and desktop layouts (styled responsively via CSS).
import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine,
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { SANS, SERIF, useTheme } from "../../theme/tokens.js";
import { fmtR } from "../../utils/format.js";
import { parseISO, startOfWeek, startOfMonth, startOfYear, clamp, fmtDateDisplay } from "../../utils/date.js";
import {
  computeEquityCurve, computeDailyR, computeSymbolStats, computeStats, computeLossStreak,
} from "../../utils/stats.js";
import CountUp from "../../CountUp.jsx";
import CardSwap, { Card } from "../CardSwap.jsx";
import RevealItem from "../RevealItem.jsx";

// ---- Dashboard ----

// Wraps CountUp with the +/- prefix and %/R suffix formatting the stats
// panels need, so the numbers themselves animate (spring, via CountUp)
// whenever the underlying value changes — e.g. switching the period
// filter — instead of just snapping to the new number.
function AnimatedStat({ value, decimals = 0, prefix = "", suffix = "", separator = "" }) {
  const v = Number(value) || 0;
  return (
    <>
      {v > 0 ? prefix : ""}
      <CountUp to={v} decimals={decimals} separator={separator} duration={0.8} delay={0.35} />
      {suffix}
    </>
  );
}

// Shared boxed-list style used by Summary, Performance by Symbol, and
// Trader Scorecard so all three read as one consistent visual language
// (a bordered panel of stacked rows) instead of three different chart types.
function BarBox({ children }) {
  const C = useTheme();
  return (
    <div style={{ width: "100%", background: C.paperSoftStat, borderBottom: `1px solid ${C.line}`, borderRadius: 0, padding: "6px 10px" }}>
      {children}
    </div>
  );
}

// One row: label on the left, a filled track in the middle (omitted when
// `percent` isn't given, e.g. a raw count like Total Trades), and the
// display value on the right. `sub` is optional smaller text below the row.
function BarRowContent({ label, percent, display, isFirst, sub }) {
  const C = useTheme();
  const hasBar = percent !== undefined && percent !== null;

  // No percent bar (e.g. Total Trades, a raw count): keep label and value
  // on the same line, side by side (label left, value right), instead of
  // stacking label above value.
  if (!hasBar) {
    return (
      <div style={{ padding: "12px 4px", borderTop: isFirst ? "none" : `1px solid ${C.lineSoft}` }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, color: C.ink, textAlign: "left" }}>
            {label}
          </div>
          <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 12, color: C.ink, flexShrink: 0 }}>
            {display}
          </span>
        </div>
        {sub && (
          <div style={{ fontFamily: SANS, fontSize: 11, color: C.muted, marginTop: 5 }}>
            {sub}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: "12px 4px", borderTop: isFirst ? "none" : `1px solid ${C.lineSoft}` }}>
      <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 13, color: C.ink, textAlign: "left" }}>
        {label}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 6 }}>
        <div style={{ flexGrow: 1, height: 6, background: C.lineSoft, overflow: "hidden" }}>
          {/* Same ink color the Emotion slider uses, but at its "idle" (un-pressed)
              opacity of 0.7 rather than full strength — these bars are static and
              never get pressed, so they should always read as the calmer, un-pressed
              state, not the bold/vivid pressed one. */}
          <div style={{ width: "100%", height: "100%", background: C.ink, opacity: 0.7, transformOrigin: "left center", transform: `scaleX(${clamp(percent, 0, 100) / 100})`, transition: "transform 0.7s cubic-bezier(.4,0,.2,1)", willChange: "transform" }} />
        </div>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 12, color: C.ink, minWidth: 44, textAlign: "right", flexShrink: 0 }}>
          {display}
        </span>
      </div>
      {sub && (
        <div style={{ fontFamily: SANS, fontSize: 11, color: C.muted, marginTop: 5 }}>
          {sub}
        </div>
      )}
    </div>
  );
}

function BarRow(props) {
  return (
    <RevealItem>
      <BarRowContent {...props} />
    </RevealItem>
  );
}

function EquityCurve({ trades }) {
  const C = useTheme();
  const data = useMemo(() => computeEquityCurve(trades), [trades]);
  const final = data.length ? data[data.length - 1].cum : 0;
  const color = final >= 0 ? C.sage : C.rustRed;
  return (
    <div style={{ width: "100%", height: 260 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -12 }}>
          <defs>
            <linearGradient id="equityFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.28} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke={C.lineSoft} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="index" tick={{ fontFamily: SANS, fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
          <YAxis tick={{ fontFamily: SANS, fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} width={40} />
          <Tooltip
            contentStyle={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 0, fontFamily: SANS, fontSize: 12 }}
            labelFormatter={(v, payload) => (payload && payload[0] ? `${payload[0].payload.symbol} \u00b7 ${fmtDateDisplay(payload[0].payload.date)}` : v)}
            formatter={(value) => [fmtR(value), "Cumulative R"]}
            cursor={{ stroke: C.faint, strokeWidth: 1 }}
          />
          <ReferenceLine y={0} stroke={C.line} />
          <Area type="monotone" dataKey="cum" stroke={color} strokeWidth={2} fill="url(#equityFill)" dot={false} activeDot={{ r: 4 }} animationBegin={250} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

function TradeRTooltip({ active, payload }) {
  const C = useTheme();
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  const color = d.r >= 0 ? C.sage : C.rustRed;
  return (
    <div style={{ background: C.paper, border: `1px solid ${C.line}`, borderRadius: 0, padding: "9px 12px", fontFamily: SANS, fontSize: 12, boxShadow: C.shadowPopover }}>
      <div style={{ color: C.muted, marginBottom: 3 }}>{d.symbol} &middot; {fmtDateDisplay(d.date)}</div>
      <div style={{ color, fontWeight: 700, fontSize: 13 }}>{fmtR(d.r)}</div>
    </div>
  );
}
function TradeRBarChart({ trades }) {
  const C = useTheme();
  const data = useMemo(() => {
    const sorted = [...trades].sort((a, b) => parseISO(a.date) - parseISO(b.date));
    return sorted.map((t, i) => ({ index: i + 1, date: t.date, symbol: t.symbol, r: t.rActual }));
  }, [trades]);
  return (
    <div style={{ width: "100%", height: 220 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 16, bottom: 0, left: -12 }}>
          <CartesianGrid stroke={C.lineSoft} strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="index" tick={{ fontFamily: SANS, fontSize: 11, fill: C.muted }} axisLine={{ stroke: C.line }} tickLine={false} />
          <YAxis tick={{ fontFamily: SANS, fontSize: 11, fill: C.muted }} axisLine={false} tickLine={false} width={40} />
          <Tooltip content={<TradeRTooltip />} cursor={{ fill: C.line, opacity: 0.18 }} />
          <ReferenceLine y={0} stroke={C.line} />
          <Bar dataKey="r" radius={0} animationBegin={250}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.r >= 0 ? C.sage : C.rustRed} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

const CAL_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const CAL_WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const calPad = (n) => String(n).padStart(2, "0");

// Kalender trade: tumpukan 12 kartu (satu per bulan) memakai CardSwap.
// Geser kartu ke samping atau tap kartu di belakang untuk ganti bulan.
function MonthCard({ year, month, dailyMap, C }) {
  const daysCount = new Date(year, month + 1, 0).getDate();
  const firstDay = new Date(year, month, 1).getDay();
  const cells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysCount }, (_, i) => i + 1),
  ];
  // Selalu 6 baris supaya jarak antar angka sama di semua bulan.
  while (cells.length < 42) cells.push(null);

  return (
    <div style={{ height: "100%", boxSizing: "border-box", padding: 14, fontFamily: SANS, color: C.ink, display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 10 }}>{CAL_MONTHS[month]}</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 3, paddingBottom: 7, marginBottom: 6, borderBottom: `1px solid ${C.line}` }}>
        {CAL_WEEKDAYS.map((w, i) => (
          <div key={i} style={{ textAlign: "center", fontSize: 10, fontWeight: 600, color: C.muted }}>{w}</div>
        ))}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gridTemplateRows: "repeat(6, 1fr)", gap: 3 }}>
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const data = dailyMap.get(`${year}-${calPad(month + 1)}-${calPad(d)}`);
          let bg = "transparent";
          let textColor = C.ink;
          if (data && data.total > 0) { bg = C.ink; textColor = C.bg; }
          else if (data && data.total < 0) { bg = C.rustRed; textColor = "#ffffff"; }
          else if (data) { bg = C.line; textColor = C.ink; }
          return (
            <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", background: bg, borderRadius: 4, color: textColor, fontSize: 11, fontWeight: 500 }}>
              {d}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Bulan yang tampil paling depan: bulan trade terbaru di tahun itu.
function latestMonth(trades, year) {
  const months = trades.map((t) => parseISO(t.date)).filter((d) => d.getFullYear() === year).map((d) => d.getMonth());
  if (months.length) return Math.max(...months);
  const now = new Date();
  return now.getFullYear() === year ? now.getMonth() : 0;
}

// Menampilkan tahun dari trade terbaru.
function TradeCalendarMonth({ trades }) {
  const C = useTheme();
  const dailyMap = useMemo(() => computeDailyR(trades), [trades]);
  const year = trades.length
    ? Math.max(...trades.map((t) => parseISO(t.date).getFullYear()))
    : new Date().getFullYear();
  const [start] = useState(() => latestMonth(trades, year));
  const months = Array.from({ length: 12 }, (_, i) => (start + i) % 12);

  // Margin negatif memangkas ruang kosong bawaan di sekeliling tumpukan kartu.
  return (
    <div style={{ margin: "-42px 0 -34px" }}>
      <CardSwap
        width={240}
        height={252}
        cardDistance={22}
        verticalDistance={26}
        depth={60}
        skewAmount={4}
        visibleCards={4}
        autoplay={false}
        parallax={0.1}
        hoverSpread={0.08}
        cardRadius={16}
      >
        {months.map((month) => (
          <Card key={month}>
            <MonthCard year={year} month={month} dailyMap={dailyMap} C={C} />
          </Card>
        ))}
      </CardSwap>
    </div>
  );
}

function SymbolPerformanceBars({ trades, filteredTrades }) {
  const C = useTheme();
  // The row set and order come from ALL trades ever logged (not the
  // period filter), so the box always lists every symbol the person has
  // traded and never reorders or resizes when the period changes. Only
  // the numbers per row come from the period-filtered trades — a symbol
  // with no activity in the current period just shows 0.
  const allSymbols = useMemo(() => computeSymbolStats(trades), [trades]);
  const periodStats = useMemo(() => {
    const map = new Map();
    computeSymbolStats(filteredTrades).forEach((s) => map.set(s.symbol, s));
    return map;
  }, [filteredTrades]);

  if (allSymbols.length === 0) return null;

  return (
    <BarBox>
      {allSymbols.map((item, i) => {
        const period = periodStats.get(item.symbol);
        const totalR = period ? period.totalR : 0;
        const winRate = period ? period.winRate : 0;
        const count = period ? period.count : 0;
        return (
          <BarRow
            key={item.symbol}
            isFirst={i === 0}
            label={item.symbol}
            display={
              <span style={{ display: "inline-flex", justifyContent: "space-between", alignItems: "baseline", minWidth: 104 }}>
                <span>Win Rate:</span>
                <span style={{ textAlign: "right" }}><AnimatedStat value={winRate} decimals={1} suffix="%" /></span>
              </span>
            }
            sub={
              <>
                <span style={{ color: totalR > 0 ? C.ink : C.faint, fontWeight: 700 }}>
                  <AnimatedStat value={totalR} decimals={2} prefix="+" suffix="R" />
                </span>
                {" "}&middot; {count} trade{count === 1 ? "" : "s"}
              </>
            }
          />
        );
      })}
    </BarBox>
  );
}

export default function Dashboard({ trades, period, customRange }) {
  const C = useTheme();

  const filteredTrades = useMemo(() => {
    if (period === "all") return trades;
    if (period === "week") return trades.filter((t) => parseISO(t.date) >= startOfWeek(new Date()));
    if (period === "month") return trades.filter((t) => parseISO(t.date) >= startOfMonth(new Date()));
    if (period === "year") return trades.filter((t) => parseISO(t.date) >= startOfYear(new Date()));
    if (period === "custom" && customRange.from && customRange.to) {
      const from = parseISO(customRange.from);
      const to = parseISO(customRange.to);
      to.setHours(23, 59, 59, 999);
      return trades.filter((t) => { const d = parseISO(t.date); return d >= from && d <= to; });
    }
    return trades;
  }, [trades, period, customRange]);
  const stats = useMemo(() => computeStats(filteredTrades), [filteredTrades]);

  const streak = useMemo(() => computeLossStreak(filteredTrades), [filteredTrades]);

  if (trades.length === 0) {
    return <div style={{ marginTop: 30, color: C.muted, fontSize: 16 }}>Log a trade to see your performance dashboard.</div>;
  }

  return (
    <div style={{ width: "100%", maxWidth: "100%" }}>
      {filteredTrades.length === 0 ? (
        <div style={{ color: C.muted, fontSize: 16, marginBottom: 28 }}>No trades logged in this period.</div>
      ) : (
        <>
          <RevealItem>
            <div style={{ marginTop: 0, marginBottom: 16, padding: "0 4px" }}>
              <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 20, letterSpacing: "-0.01em", color: C.ink }}>Summary</div>
              <div style={{ fontSize: 11, color: C.muted, marginTop: 3, marginBottom: 0 }}>
                {filteredTrades.length} trade{filteredTrades.length === 1 ? "" : "s"} in this period
              </div>
            </div>
          </RevealItem>
          <div style={{ marginBottom: 22 }}>
            <BarBox>
              <BarRow isFirst label="Total Trades" display={<AnimatedStat value={stats.total} decimals={0} />} />
              <BarRow label="Total R" display={<AnimatedStat value={stats.totalR} decimals={2} prefix="+" suffix="R" />} />
              <BarRow label="Win Rate" display={<AnimatedStat value={stats.winRate} decimals={1} suffix="%" />} />
              <BarRow label="Expectancy" display={<AnimatedStat value={stats.expectancy} decimals={2} prefix="+" suffix="R" />} />
              <BarRow label="Avg Win" display={<AnimatedStat value={stats.avgWin} decimals={2} prefix="+" suffix="R" />} />
              <BarRow label="Avg Loss" display={<AnimatedStat value={stats.avgLoss} decimals={2} suffix="R" />} />
              <BarRow label="Risk Consistency" display={stats.riskCount >= 2 ? <AnimatedStat value={stats.riskConsistency} decimals={0} suffix="%" /> : "-"} />
              <BarRow label="Losing Streak" display={streak.current} />
            </BarBox>
          </div>

          <div style={{ marginBottom: 22 }}>
            <RevealItem>
              <div style={{ padding: "0 4px", marginBottom: 16 }}>
                <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 20, letterSpacing: "-0.01em", color: C.ink }}>Performance by Symbol</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3, marginBottom: 0 }}>Total R per symbol, sorted by most profitable</div>
              </div>
            </RevealItem>
            <SymbolPerformanceBars trades={trades} filteredTrades={filteredTrades} />
          </div>

          <div>
            <RevealItem>
              <div style={{ padding: "0 4px", marginBottom: 16 }}>
                <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 20, letterSpacing: "-0.01em", color: C.ink }}>Trade Calendar</div>
                <div style={{ fontSize: 11, color: C.muted, marginTop: 3, marginBottom: 0 }}>Daily P&amp;L</div>
              </div>
            </RevealItem>
            <div style={{ width: "100%", background: C.paperSoftStat, borderRadius: 0, padding: "16px 18px" }}>
              <TradeCalendarMonth trades={trades} />
            </div>
          </div>

        </>
      )}
    </div>
  );
}
