import React, { useMemo } from 'react';

export default function DailySettingsView({ students, distributionSettings, onToggleGroup, onToggleAllGroups }) {
    const closedDeptCount = Object.values(distributionSettings.departments).filter((v) => v === false).length;
    const closedMajorCount = Object.values(distributionSettings.majors).filter((v) => v === false).length;
    const totalClosed = closedDeptCount + closedMajorCount;
    const departments = (0, import_react3.useMemo)(
      () => Object.keys(distributionSettings.departments).sort(),
      [distributionSettings.departments]
    );
    const majorEntries = (0, import_react3.useMemo)(() => {
      const map = /* @__PURE__ */ new Map();
      students.forEach((s) => {
        if (!map.has(s.major)) {
          map.set(s.major, { major: s.major, department: s.department, total: 0, picked: 0 });
        }
        const entry = map.get(s.major);
        entry.total += 1;
        if (s.status === "picked")
          entry.picked += 1;
      });
      return Array.from(map.values()).sort(
        (a, b) => a.department.localeCompare(b.department) || a.major.localeCompare(b.major)
      );
    }, [students]);
    return /* @__PURE__ */ import_react3.default.createElement("main", { className: "flex-1 max-w-4xl w-full mx-auto px-4 py-5 space-y-5" }, /* @__PURE__ */ import_react3.default.createElement("section", { className: "bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "w-2.5 h-2.5 rounded-full bg-purple-600" }), /* @__PURE__ */ import_react3.default.createElement("h2", { className: "text-base sm:text-lg font-bold text-slate-900" }, "\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E01\u0E25\u0E38\u0E48\u0E21\u0E41\u0E08\u0E01\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19 (Daily Schedule Gate)")), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-500 mt-1" }, "\u0E40\u0E1B\u0E34\u0E14/\u0E1B\u0E34\u0E14\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E01\u0E32\u0E23\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E22\u0E01\u0E15\u0E32\u0E21 ", /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32"), " \u0E41\u0E25\u0E30 ", /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32"), " \u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E04\u0E34\u0E27\u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19\u0E43\u0E19\u0E41\u0E15\u0E48\u0E25\u0E30\u0E27\u0E31\u0E19")), /* @__PURE__ */ import_react3.default.createElement(
      "div",
      {
        className: `shrink-0 self-start sm:self-center px-3 py-1.5 rounded-xl text-xs ${totalClosed > 0 ? "bg-purple-100 border border-purple-300 text-purple-900 font-bold" : "bg-emerald-50 border border-emerald-200 text-emerald-800 font-semibold"}`
      },
      totalClosed > 0 ? `\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22 ${closedDeptCount} \u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32, ${closedMajorCount} \u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32` : "\u0E40\u0E1B\u0E34\u0E14\u0E08\u0E48\u0E32\u0E22\u0E17\u0E38\u0E01\u0E01\u0E25\u0E38\u0E48\u0E21 (100%)"
    )), /* @__PURE__ */ import_react3.default.createElement("section", { className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "text-sm font-bold text-slate-800" }, "1. \u0E40\u0E1B\u0E34\u0E14/\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E15\u0E32\u0E21\u300C\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32 (Department)\u300D"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-500" }, "\u0E1B\u0E34\u0E14\u0E2A\u0E27\u0E34\u0E15\u0E0A\u0E4C\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32\u0E17\u0E35\u0E48\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E16\u0E36\u0E07\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E27\u0E31\u0E19\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => onToggleAllGroups("department", true),
        className: "px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
      },
      "\u0E40\u0E1B\u0E34\u0E14\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => onToggleAllGroups("department", false),
        className: "px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition"
      },
      "\u0E1B\u0E34\u0E14\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    ))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "divide-y divide-slate-100" }, departments.map((dept) => {
      const isEnabled = distributionSettings.departments[dept] !== false;
      const deptStudents = students.filter((s) => s.department === dept);
      const pickedCount = deptStudents.filter((s) => s.status === "picked").length;
      return /* @__PURE__ */ import_react3.default.createElement(
        "div",
        {
          key: dept,
          className: `px-4 py-3.5 flex items-center justify-between gap-3 transition ${isEnabled ? "bg-white" : "bg-purple-50/50"}`
        },
        /* @__PURE__ */ import_react3.default.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2 flex-wrap" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-sm font-bold text-slate-900" }, dept), /* @__PURE__ */ import_react3.default.createElement(
          "span",
          {
            className: `px-2 py-0.5 rounded-full text-[10px] font-bold ${isEnabled ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`
          },
          isEnabled ? "\u0E40\u0E1B\u0E34\u0E14\u0E08\u0E48\u0E32\u0E22\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49" : "\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22"
        )), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-500 mt-0.5" }, "\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 ", deptStudents.length, " \u0E04\u0E19 \u2022 \u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27 ", pickedCount, " \u0E04\u0E19")),
        /* @__PURE__ */ import_react3.default.createElement(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": isEnabled,
            onClick: () => onToggleGroup("department", dept),
            className: `relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isEnabled ? "bg-emerald-500" : "bg-slate-300"}`
          },
          /* @__PURE__ */ import_react3.default.createElement(
            "span",
            {
              className: `pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${isEnabled ? "translate-x-5" : "translate-x-0"}`
            }
          )
        )
      );
    }))), /* @__PURE__ */ import_react3.default.createElement("section", { className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "px-4 py-3.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "text-sm font-bold text-slate-800" }, "2. \u0E40\u0E1B\u0E34\u0E14/\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E15\u0E32\u0E21\u300C\u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32 (Major)\u300D"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-500" }, "\u0E04\u0E27\u0E1A\u0E04\u0E38\u0E21\u0E41\u0E22\u0E01\u0E22\u0E48\u0E2D\u0E22\u0E23\u0E30\u0E14\u0E31\u0E1A\u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32 (\u0E2B\u0E32\u0E01\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32\u0E41\u0E21\u0E48\u0E16\u0E39\u0E01\u0E1B\u0E34\u0E14 \u0E08\u0E30\u0E16\u0E37\u0E2D\u0E27\u0E48\u0E32\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22\u0E40\u0E0A\u0E48\u0E19\u0E01\u0E31\u0E19)")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-1.5" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => onToggleAllGroups("major", true),
        className: "px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition"
      },
      "\u0E40\u0E1B\u0E34\u0E14\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => onToggleAllGroups("major", false),
        className: "px-3 py-1.5 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-semibold transition"
      },
      "\u0E1B\u0E34\u0E14\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"
    ))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "divide-y divide-slate-100" }, majorEntries.map((item) => {
      const isMajorEnabled = distributionSettings.majors[item.major] !== false;
      const isParentDeptEnabled = distributionSettings.departments[item.department] !== false;
      const effectiveEnabled = isMajorEnabled && isParentDeptEnabled;
      return /* @__PURE__ */ import_react3.default.createElement(
        "div",
        {
          key: item.major,
          className: `px-4 py-3.5 flex items-center justify-between gap-3 transition ${effectiveEnabled ? "bg-white" : "bg-purple-50/40"}`
        },
        /* @__PURE__ */ import_react3.default.createElement("div", { className: "min-w-0" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2 flex-wrap" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-sm font-semibold text-slate-900" }, item.major), /* @__PURE__ */ import_react3.default.createElement(
          "span",
          {
            className: `px-2 py-0.5 rounded-full text-[10px] font-bold ${effectiveEnabled ? "bg-emerald-100 text-emerald-800" : "bg-purple-100 text-purple-800"}`
          },
          effectiveEnabled ? "\u0E40\u0E1B\u0E34\u0E14\u0E08\u0E48\u0E32\u0E22" : !isParentDeptEnabled ? "\u0E1B\u0E34\u0E14\u0E15\u0E32\u0E21\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32" : "\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22"
        )), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-500 mt-0.5" }, "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32", item.department, " \u2022 \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 ", item.total, " \u0E04\u0E19 (\u0E23\u0E31\u0E1A\u0E41\u0E25\u0E49\u0E27 ", item.picked, " \u0E04\u0E19)")),
        /* @__PURE__ */ import_react3.default.createElement(
          "button",
          {
            type: "button",
            role: "switch",
            "aria-checked": isMajorEnabled,
            onClick: () => onToggleGroup("major", item.major),
            className: `relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ${isMajorEnabled ? "bg-emerald-500" : "bg-slate-300"}`
          },
          /* @__PURE__ */ import_react3.default.createElement(
            "span",
            {
              className: `pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition duration-200 ${isMajorEnabled ? "translate-x-5" : "translate-x-0"}`
            }
          )
        )
      );
    }))));
  }
