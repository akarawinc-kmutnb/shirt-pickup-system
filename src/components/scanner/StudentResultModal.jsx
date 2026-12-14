import React, { useState, useEffect } from 'react';
import { X, Check, PlusCircle, Clock, AlertTriangle, LockOpen } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { SoundFX } from '../../services/soundFX';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';

export default function StudentResultModal({ student, distributionSettings, onClose, onConfirmPickup, onRegisterBackorder, onConfirmBackorderDispense, onNotify }) {
    const [isOverridden, setIsOverridden] = (0, import_react3.useState)(false);
    const [showBackorderForm, setShowBackorderForm] = (0, import_react3.useState)(false);
    const [requestedSize, setRequestedSize] = (0, import_react3.useState)("M");
    const [backorderNote, setBackorderNote] = (0, import_react3.useState)("");
    (0, import_react3.useEffect)(() => {
      if (student) {
        setIsOverridden(false);
        setShowBackorderForm(false);
        setRequestedSize(SHIRT_SIZES.includes(student.originalSize) ? student.originalSize : "M");
        setBackorderNote("");
      }
    }, [student]);
    if (!student)
      return null;
    const groupCheck = checkGroupAllowedToday(student, distributionSettings);
    const isBlockedBySchedule = student.status !== "picked" && !groupCheck.allowed && !isOverridden;
    const handleOverride = () => {
      setIsOverridden(true);
      SoundFX.playSuccessBeep();
      onNotify("\u0E1B\u0E25\u0E14\u0E25\u0E47\u0E2D\u0E01\u0E2D\u0E19\u0E38\u0E42\u0E25\u0E21\u0E08\u0E48\u0E32\u0E22\u0E01\u0E23\u0E13\u0E35\u0E1E\u0E34\u0E40\u0E28\u0E29 (Override) \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23\u0E19\u0E35\u0E49\u0E41\u0E25\u0E49\u0E27", "warning");
    };
    const handleBackorderSubmit = (e) => {
      e.preventDefault();
      onRegisterBackorder(student.studentId, requestedSize, backorderNote.trim());
    };
    return /* @__PURE__ */ import_react3.default.createElement("div", { className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/70 backdrop-blur-xs p-0 sm:p-4" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "px-5 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-xs font-bold uppercase tracking-wider text-slate-500" }, "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32"), /* @__PURE__ */ import_react3.default.createElement(StatusBadge, { status: student.status })), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: onClose,
        className: "w-8 h-8 rounded-full bg-slate-200/80 hover:bg-slate-300 flex items-center justify-center text-slate-600 transition"
      },
      /* @__PURE__ */ import_react3.default.createElement(X, { className: "w-5 h-5" })
    )), /* @__PURE__ */ import_react3.default.createElement("div", { className: "p-5 overflow-y-auto space-y-4 flex-1" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-start justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200/80" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "space-y-1 min-w-0" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs font-bold text-blue-700 tracking-wide" }, "\u0E23\u0E2B\u0E31\u0E2A\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32: ", student.studentId), /* @__PURE__ */ import_react3.default.createElement("h3", { className: "text-lg sm:text-xl font-bold text-slate-900 leading-snug" }, student.fullName), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-600" }, student.department, " \u2022 \u0E2A\u0E32\u0E02\u0E32", student.major), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-500" }, "\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D: ", student.phone), /* @__PURE__ */ import_react3.default.createElement("div", { className: "pt-1" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-block px-2.5 py-0.5 rounded-md bg-blue-100 text-blue-800 text-[11px] font-semibold" }, student.shirtType))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "shrink-0 flex flex-col items-center justify-center bg-slate-900 text-white rounded-2xl px-4 py-3 min-w-[92px] shadow-md border border-slate-700" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-[10px] uppercase tracking-wider text-slate-400 font-semibold" }, "\u0E44\u0E0B\u0E2A\u0E4C\u0E40\u0E2A\u0E37\u0E49\u0E2D"), /* @__PURE__ */ import_react3.default.createElement(
      "span",
      {
        className: `font-extrabold tracking-tight mt-0.5 ${student.originalSize === "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38" ? "text-lg sm:text-xl text-amber-300 text-center leading-tight mt-1" : "text-3xl sm:text-4xl text-amber-400"}`
      },
      student.originalSize
    ))), isBlockedBySchedule && /* @__PURE__ */ import_react3.default.createElement("div", { className: "rounded-2xl p-4 border-2 border-purple-400 bg-gradient-to-br from-purple-50 to-amber-50 text-purple-950 space-y-2.5 shadow-sm" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-start gap-2.5" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0 mt-0.5" }, /* @__PURE__ */ import_react3.default.createElement(Clock, { className: "w-5 h-5" })), /* @__PURE__ */ import_react3.default.createElement("div", { className: "space-y-1" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-sm font-bold text-purple-900" }, "\u0E27\u0E31\u0E19\u0E19\u0E35\u0E49\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E34\u0E14\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E01\u0E25\u0E38\u0E48\u0E21\u0E19\u0E35\u0E49"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-purple-800 leading-relaxed" }, groupCheck.reason, " \u2014 \u0E01\u0E23\u0E38\u0E13\u0E32\u0E41\u0E08\u0E49\u0E07\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u0E21\u0E32\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D\u0E15\u0E32\u0E21\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E27\u0E31\u0E19 \u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21\u0E2D\u0E19\u0E38\u0E42\u0E25\u0E21\u0E14\u0E49\u0E32\u0E19\u0E25\u0E48\u0E32\u0E07\u0E2B\u0E32\u0E01\u0E21\u0E35\u0E40\u0E2B\u0E15\u0E38\u0E08\u0E33\u0E40\u0E1B\u0E47\u0E19"))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "pt-2 border-t border-purple-200/80 flex flex-col sm:flex-row gap-2" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: handleOverride,
        className: "flex-1 py-2.5 px-3 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
      },
      /* @__PURE__ */ import_react3.default.createElement(LockOpen, { className: "w-4 h-4" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E2D\u0E19\u0E38\u0E42\u0E25\u0E21\u0E08\u0E48\u0E32\u0E22\u0E01\u0E23\u0E13\u0E35\u0E1E\u0E34\u0E40\u0E28\u0E29 (Override)")
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: onClose,
        className: "py-2.5 px-3.5 rounded-xl bg-white hover:bg-purple-100/70 text-purple-900 border border-purple-300 font-semibold text-xs transition"
      },
      "\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07"
    ))), !isBlockedBySchedule && student.status === "pending" && /* @__PURE__ */ import_react3.default.createElement("div", { className: "space-y-3" }, student.originalSize === "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38" && /* @__PURE__ */ import_react3.default.createElement("div", { className: "p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs" }, "\u26A0\uFE0F \u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u0E23\u0E32\u0E22\u0E19\u0E35\u0E49 ", /* @__PURE__ */ import_react3.default.createElement("strong", null, '"\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E44\u0E0B\u0E2A\u0E4C"'), " \u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A \u0E01\u0E23\u0E38\u0E13\u0E32\u0E01\u0E14\u0E1B\u0E38\u0E48\u0E21 ", /* @__PURE__ */ import_react3.default.createElement("strong", null, "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01 (\u0E23\u0E31\u0E1A\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E07)"), " \u0E14\u0E49\u0E32\u0E19\u0E25\u0E48\u0E32\u0E07\u0E40\u0E1E\u0E37\u0E48\u0E2D\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E44\u0E0B\u0E2A\u0E4C\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23"), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        disabled: student.originalSize === "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38",
        onClick: () => onConfirmPickup(student.studentId),
        className: `w-full py-4 px-5 rounded-2xl font-bold text-base transition-all flex items-center justify-center gap-2.5 ${student.originalSize === "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E30\u0E1A\u0E38" ? "bg-slate-300 text-slate-500 cursor-not-allowed" : "bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white shadow-lg shadow-emerald-600/25"}`
      },
      /* @__PURE__ */ import_react3.default.createElement(Check, { className: "w-6 h-6" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E01\u0E32\u0E23\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D (Confirm Pickup)")
    ), !showBackorderForm ? /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => setShowBackorderForm(true),
        className: "w-full py-3.5 px-4 rounded-2xl bg-orange-50 hover:bg-orange-100 active:scale-[0.99] text-orange-800 border-2 border-orange-300 font-semibold text-sm transition-all flex items-center justify-center gap-2"
      },
      /* @__PURE__ */ import_react3.default.createElement(CirclePlus, { className: "w-5 h-5 text-orange-600" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01 (\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E44\u0E0B\u0E2A\u0E4C / \u0E23\u0E2D\u0E23\u0E31\u0E1A\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E07)")
    ) : /* @__PURE__ */ import_react3.default.createElement(
      "form",
      {
        onSubmit: handleBackorderSubmit,
        className: "bg-orange-50/80 border border-orange-200 rounded-2xl p-4 space-y-3"
      },
      /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center justify-between" }, /* @__PURE__ */ import_react3.default.createElement("h4", { className: "text-xs font-bold text-orange-900 uppercase tracking-wider" }, "\u0E41\u0E1A\u0E1A\u0E1F\u0E2D\u0E23\u0E4C\u0E21\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E23\u0E2D\u0E1A\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01"), /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "button",
          onClick: () => setShowBackorderForm(false),
          className: "text-xs text-orange-700 underline"
        },
        "\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01"
      )),
      /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-700 mb-1" }, "\u0E44\u0E0B\u0E2A\u0E4C\u0E17\u0E35\u0E48\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E02\u0E2D\u0E23\u0E31\u0E1A\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01 ", /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-rose-500" }, "*")), /* @__PURE__ */ import_react3.default.createElement(
        "select",
        {
          required: true,
          value: requestedSize,
          onChange: (e) => setRequestedSize(e.target.value),
          className: "w-full px-3.5 py-3 rounded-xl border border-orange-300 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-orange-500"
        },
        SHIRT_SIZES.map((sz) => /* @__PURE__ */ import_react3.default.createElement("option", { key: sz, value: sz }, "\u0E44\u0E0B\u0E2A\u0E4C ", sz))
      )),
      /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-700 mb-1" }, "\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D / \u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21 ", /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-rose-500" }, "*")), /* @__PURE__ */ import_react3.default.createElement(
        "input",
        {
          type: "text",
          required: true,
          value: backorderNote,
          onChange: (e) => setBackorderNote(e.target.value),
          placeholder: "\u0E40\u0E0A\u0E48\u0E19 \u0E02\u0E2D\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E08\u0E32\u0E01 L \u0E40\u0E1B\u0E47\u0E19 XL \u0E2B\u0E23\u0E37\u0E2D \u0E44\u0E0B\u0E2A\u0E4C M \u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19\u0E2B\u0E21\u0E14",
          className: "w-full px-3.5 py-2.5 rounded-xl border border-orange-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
        }
      )),
      /* @__PURE__ */ import_react3.default.createElement(
        "button",
        {
          type: "submit",
          className: "w-full py-3.5 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 active:scale-[0.99] text-white font-bold text-sm shadow-md transition-all"
        },
        "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01"
      )
    )), !isBlockedBySchedule && student.status === "backorder" && /* @__PURE__ */ import_react3.default.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "rounded-2xl p-4 border-2 border-orange-300 bg-orange-50 text-orange-950 space-y-1.5" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2 font-bold text-orange-800 text-sm" }, /* @__PURE__ */ import_react3.default.createElement(Clock, { className: "w-5 h-5 text-orange-600 shrink-0" }), /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01\u0E44\u0E27\u0E49\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E27\u0E25\u0E32 ", student.updatedAt)), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-sm font-bold text-orange-900" }, "\u0E02\u0E2D\u0E23\u0E31\u0E1A\u0E44\u0E0B\u0E2A\u0E4C:", " ", /* @__PURE__ */ import_react3.default.createElement("span", { className: "px-2 py-0.5 rounded bg-orange-200 text-orange-950" }, student.backorderSize)), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-orange-800" }, "\u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38: ", student.backorderNote || "-"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-orange-700 pt-1 border-t border-orange-200/80" }, "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E42\u0E14\u0E22: ", student.staffName, " (", student.staffEmail, ")")), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => onConfirmBackorderDispense(student.studentId),
        className: "w-full py-4 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm sm:text-base shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
      },
      /* @__PURE__ */ import_react3.default.createElement(Check, { className: "w-5 h-5" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E23\u0E2D\u0E1A\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01 (\u0E23\u0E31\u0E1A\u0E02\u0E2D\u0E07\u0E41\u0E25\u0E49\u0E27)")
    )), student.status === "picked" && /* @__PURE__ */ import_react3.default.createElement("div", { className: "space-y-3" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "rounded-2xl p-4 border-2 border-rose-400 bg-rose-50 text-rose-950 space-y-1.5 shadow-inner" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2 font-bold text-rose-700 text-base" }, /* @__PURE__ */ import_react3.default.createElement(TriangleAlert, { className: "w-6 h-6 text-rose-600 shrink-0" }), /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E41\u0E08\u0E49\u0E07\u0E40\u0E15\u0E37\u0E2D\u0E19: \u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27!")), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-sm font-semibold text-rose-900" }, "\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E44\u0E1B\u0E41\u0E25\u0E49\u0E27\u0E40\u0E21\u0E37\u0E48\u0E2D\u0E40\u0E27\u0E25\u0E32 ", student.updatedAt, " (\u0E44\u0E0B\u0E2A\u0E4C\u0E17\u0E35\u0E48\u0E23\u0E31\u0E1A:", " ", /* @__PURE__ */ import_react3.default.createElement("strong", null, student.backorderSize || student.originalSize), ")"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-rose-800 pt-1 border-t border-rose-200" }, "\u0E08\u0E48\u0E32\u0E22\u0E42\u0E14\u0E22: ", student.staffName, " (", student.staffEmail, ")")), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: onClose,
        className: "w-full py-3.5 px-4 rounded-2xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-sm transition"
      },
      "\u0E1B\u0E34\u0E14\u0E2B\u0E19\u0E49\u0E32\u0E15\u0E48\u0E32\u0E07\u0E19\u0E35\u0E49 (\u0E2A\u0E41\u0E01\u0E19\u0E04\u0E19\u0E16\u0E31\u0E14\u0E44\u0E1B)"
    )))));
  }
