// src/components/common/PeriodFilterBar.jsx
// Filter periode untuk Dashboard dan History: segmented control RubberSegment
// (All / Week / Month / Year / Custom). Dirender sebagai saudara flex yang tidak
// ikut scroll, tepat di bawah marquee, dengan garis bawah pemisah
// (lihat App.jsx dan src/styles/*.js).
import React from "react";
import { SANS, useTheme } from "../../theme/tokens.js";
import CustomRangeField from "./CustomRangeField.jsx";
import RubberSegment from "../RubberSegment.jsx";

const OPTIONS = [
  { value: "all", label: "All" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
  { value: "year", label: "Year" },
  { value: "custom", label: "Custom" },
];

export default function PeriodFilterBar({ period, setPeriod, customRange, setCustomRange }) {
  const C = useTheme();

  return (
    <div className="period-filter-header" style={{ background: C.bg, borderBottom: `1px solid ${C.line}`, position: "relative", zIndex: 20 }}>
      <div className="period-filter-header-inner">
        <div className="period-filter-row" style={{ flexWrap: "wrap", rowGap: 10 }}>
          <div style={{ fontFamily: SANS, maxWidth: "100%" }}>
            <RubberSegment
              items={OPTIONS}
              value={period}
              onChange={(v) => setPeriod(v)}
              equalSlots={false}
              size="md"
              trackColor="#1c1c1c"
              thumbColor={C.ink}
              textColor={C.ink}
              activeTextColor={C.bg}
              aria-label="Filter periode"
            />
          </div>
          {period === "custom" && (
            <CustomRangeField
              from={customRange.from}
              to={customRange.to}
              onChangeFrom={(d) => setCustomRange((r) => ({ ...r, from: d }))}
              onChangeTo={(d) => setCustomRange((r) => ({ ...r, to: d }))}
              autoOpen
            />
          )}
        </div>
      </div>
    </div>
  );
}
