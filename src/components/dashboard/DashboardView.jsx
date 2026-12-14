import React, { useState, useMemo } from 'react';
import { Download, X, AlertTriangle } from 'lucide-react';
import { SHIRT_SIZES } from '../../constants/mockData';
import { SoundFX } from '../../services/soundFX';
import { checkGroupAllowedToday } from '../../utils/helpers';
import StatusBadge from '../common/StatusBadge';

export default function DashboardView({ students, initialStock, distributionSettings, onSelectStudent, onResetDemo, onNotify }) {
    const [statusFilter, setStatusFilter] = (0, import_react3.useState)("all");
    const [deptFilter, setDeptFilter] = (0, import_react3.useState)("all");
    const [majorFilter, setMajorFilter] = (0, import_react3.useState)("all");
    const [searchQuery, setSearchQuery] = (0, import_react3.useState)("");
    const [showResetModal, setShowResetModal] = (0, import_react3.useState)(false);
    const stats = (0, import_react3.useMemo)(() => {
      const total = students.length;
      const picked = students.filter((s) => s.status === "picked").length;
      const backorder = students.filter((s) => s.status === "backorder").length;
      const pending = students.filter((s) => s.status === "pending").length;
      return {
        total,
        picked,
        pickedPct: total > 0 ? Math.round(picked / total * 100) : 0,
        backorder,
        pending
      };
    }, [students]);
    const inventoryRows = (0, import_react3.useMemo)(() => {
      return SHIRT_SIZES.map((size) => {
        const initial = initialStock[size] || 0;
        const dispensed = students.filter((s) => {
          if (s.status !== "picked")
            return false;
          const actualSize = s.backorderSize ? s.backorderSize : s.originalSize;
          return actualSize === size;
        }).length;
        const remaining = initial - dispensed;
        const backorderDemand = students.filter((s) => s.status === "backorder" && s.backorderSize === size).length;
        return { size, initial, dispensed, remaining, backorderDemand };
      });
    }, [students, initialStock]);
    const inventoryTotals = (0, import_react3.useMemo)(() => {
      return inventoryRows.reduce(
        (acc, r) => ({
          initial: acc.initial + r.initial,
          dispensed: acc.dispensed + r.dispensed,
          remaining: acc.remaining + r.remaining,
          backorderDemand: acc.backorderDemand + r.backorderDemand
        }),
        { initial: 0, dispensed: 0, remaining: 0, backorderDemand: 0 }
      );
    }, [inventoryRows]);
    const departments = (0, import_react3.useMemo)(() => [...new Set(students.map((s) => s.department))].sort(), [students]);
    const majors = (0, import_react3.useMemo)(() => {
      const relevant = deptFilter === "all" ? students : students.filter((s) => s.department === deptFilter);
      return [...new Set(relevant.map((s) => s.major))].sort();
    }, [students, deptFilter]);
    const handleDeptChange = (nextDept) => {
      setDeptFilter(nextDept);
      const validMajors = nextDept === "all" ? students.map((s) => s.major) : students.filter((s) => s.department === nextDept).map((s) => s.major);
      if (!validMajors.includes(majorFilter)) {
        setMajorFilter("all");
      }
    };
    const clearFilters = () => {
      setStatusFilter("all");
      setDeptFilter("all");
      setMajorFilter("all");
      setSearchQuery("");
      onNotify("\u0E25\u0E49\u0E32\u0E07\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27", "info");
    };
    const filteredStudents = (0, import_react3.useMemo)(() => {
      const q = searchQuery.trim().toLowerCase();
      return students.filter((s) => {
        const matchStatus = statusFilter === "all" || s.status === statusFilter;
        const matchDept = deptFilter === "all" || s.department === deptFilter;
        const matchMajor = majorFilter === "all" || s.major === majorFilter;
        const matchQuery = !q || s.studentId.toLowerCase().includes(q) || s.fullName.toLowerCase().includes(q) || s.department.toLowerCase().includes(q) || s.major.toLowerCase().includes(q) || s.originalSize.toLowerCase().includes(q) || s.backorderSize && s.backorderSize.toLowerCase().includes(q) || s.staffName && s.staffName.toLowerCase().includes(q);
        return matchStatus && matchDept && matchMajor && matchQuery;
      });
    }, [students, statusFilter, deptFilter, majorFilter, searchQuery]);
    const handleExportCSV = () => {
      const headers = [
        "\u0E23\u0E2B\u0E31\u0E2A\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32",
        "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25",
        "\u0E40\u0E1A\u0E2D\u0E23\u0E4C\u0E42\u0E17\u0E23",
        "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32",
        "\u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32",
        "\u0E2A\u0E34\u0E17\u0E18\u0E34\u0E4C\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E15\u0E32\u0E21\u0E23\u0E2D\u0E1A\u0E27\u0E31\u0E19",
        "\u0E1B\u0E23\u0E30\u0E40\u0E20\u0E17\u0E40\u0E2A\u0E37\u0E49\u0E2D",
        "\u0E44\u0E0B\u0E2A\u0E4C\u0E40\u0E14\u0E34\u0E21\u0E17\u0E35\u0E48\u0E08\u0E2D\u0E07",
        "\u0E2A\u0E16\u0E32\u0E19\u0E30",
        "\u0E44\u0E0B\u0E2A\u0E4C\u0E17\u0E35\u0E48\u0E02\u0E2D\u0E43\u0E19\u0E23\u0E2D\u0E1A\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01",
        "\u0E2B\u0E21\u0E32\u0E22\u0E40\u0E2B\u0E15\u0E38\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01",
        "\u0E40\u0E27\u0E25\u0E32\u0E17\u0E35\u0E48\u0E17\u0E33\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23",
        "\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E17\u0E33\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 (\u0E0A\u0E37\u0E48\u0E2D)",
        "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48"
      ];
      const statusMap = {
        pending: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D",
        picked: "\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27",
        backorder: "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01 (\u0E23\u0E2D\u0E23\u0E31\u0E1A\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E07)"
      };
      const rows = filteredStudents.map((s) => [
        s.studentId,
        s.fullName,
        s.phone,
        s.department,
        s.major,
        checkGroupAllowedToday(s, distributionSettings).allowed ? "\u0E40\u0E1B\u0E34\u0E14\u0E08\u0E48\u0E32\u0E22\u0E15\u0E32\u0E21\u0E23\u0E2D\u0E1A" : "\u0E1B\u0E34\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22\u0E1B\u0E23\u0E30\u0E08\u0E33\u0E27\u0E31\u0E19",
        s.shirtType,
        s.originalSize,
        statusMap[s.status] || s.status,
        s.backorderSize || "-",
        s.backorderNote || "-",
        s.updatedAt || "-",
        s.staffName || "-",
        s.staffEmail || "-"
      ]);
      const escapeCSV = (val) => `"${String(val).replace(/"/g, '""')}"`;
      const csvContent = "\uFEFF" + [headers.map(escapeCSV).join(","), ...rows.map((r) => r.map(escapeCSV).join(","))].join("\r\n");
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `\u0E23\u0E32\u0E22\u0E07\u0E32\u0E19\u0E01\u0E32\u0E23\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32_${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      SoundFX.playSuccessBeep();
      onNotify(`\u0E2A\u0E48\u0E07\u0E2D\u0E2D\u0E01\u0E44\u0E1F\u0E25\u0E4C CSV \u0E08\u0E33\u0E19\u0E27\u0E19 ${filteredStudents.length} \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 \u0E40\u0E23\u0E35\u0E22\u0E1A\u0E23\u0E49\u0E2D\u0E22\u0E41\u0E25\u0E49\u0E27`, "success");
    };
    return /* @__PURE__ */ import_react3.default.createElement("main", { className: "flex-1 max-w-5xl w-full mx-auto px-4 py-5 space-y-5" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h2", { className: "text-lg font-bold text-slate-900" }, "\u0E2A\u0E23\u0E38\u0E1B\u0E22\u0E2D\u0E14\u0E01\u0E32\u0E23\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D & \u0E2A\u0E15\u0E47\u0E2D\u0E01\u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-500" }, "\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E41\u0E1A\u0E1A Real-time \u0E17\u0E31\u0E19\u0E17\u0E35\u0E17\u0E35\u0E48\u0E21\u0E35\u0E01\u0E32\u0E23\u0E2A\u0E41\u0E01\u0E19\u0E2B\u0E23\u0E37\u0E2D\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01")), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: handleExportCSV,
        className: "py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white font-semibold text-xs sm:text-sm shadow-sm transition flex items-center justify-center gap-2 shrink-0"
      },
      /* @__PURE__ */ import_react3.default.createElement(Download, { className: "w-4 h-4" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E2A\u0E48\u0E07\u0E2D\u0E2D\u0E01\u0E44\u0E1F\u0E25\u0E4C Excel (CSV)")
    )), /* @__PURE__ */ import_react3.default.createElement("section", { className: "grid grid-cols-2 lg:grid-cols-4 gap-3" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-white p-4 rounded-2xl border border-slate-200 shadow-sm" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs font-medium text-slate-500" }, "\u0E22\u0E2D\u0E14\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-2xl sm:text-3xl font-bold text-slate-900 mt-1" }, stats.total), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-400 mt-1" }, "\u0E23\u0E32\u0E22\u0E0A\u0E37\u0E48\u0E2D\u0E43\u0E19\u0E23\u0E30\u0E1A\u0E1A")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs font-semibold text-emerald-700" }, "\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E41\u0E25\u0E49\u0E27 (\u0E08\u0E48\u0E32\u0E22\u0E08\u0E23\u0E34\u0E07)"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-2xl sm:text-3xl font-bold text-emerald-700 mt-1" }, stats.picked), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-emerald-600 mt-1" }, stats.pickedPct, "% \u0E02\u0E2D\u0E07\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-orange-50/70 p-4 rounded-2xl border border-orange-200 shadow-sm" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs font-semibold text-orange-700" }, "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-2xl sm:text-3xl font-bold text-orange-600 mt-1" }, stats.backorder), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-orange-600/80 mt-1" }, "\u0E23\u0E2D\u0E08\u0E48\u0E32\u0E22\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E07")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-amber-50/60 p-4 rounded-2xl border border-amber-200 shadow-sm" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs font-semibold text-amber-800" }, "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E32\u0E15\u0E34\u0E14\u0E15\u0E48\u0E2D"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-2xl sm:text-3xl font-bold text-amber-700 mt-1" }, stats.pending), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-amber-600 mt-1" }, "\u0E04\u0E07\u0E04\u0E49\u0E32\u0E07\u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19"))), /* @__PURE__ */ import_react3.default.createElement("section", { className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "px-4 py-3.5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-1" }, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "text-sm font-bold text-slate-800" }, "\u0E15\u0E32\u0E23\u0E32\u0E07\u0E2A\u0E23\u0E38\u0E1B\u0E2A\u0E15\u0E47\u0E2D\u0E01 & \u0E22\u0E2D\u0E14\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01\u0E41\u0E22\u0E01\u0E15\u0E32\u0E21\u0E44\u0E0B\u0E2A\u0E4C (10 \u0E44\u0E0B\u0E2A\u0E4C)"), /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-[11px] text-slate-400" }, "* \u0E01\u0E32\u0E23\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01\u0E08\u0E30\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E15\u0E31\u0E14\u0E2A\u0E15\u0E47\u0E2D\u0E01\u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19\u0E08\u0E19\u0E01\u0E27\u0E48\u0E32\u0E08\u0E30\u0E01\u0E14\u0E08\u0E48\u0E32\u0E22\u0E23\u0E2D\u0E1A\u0E2B\u0E25\u0E31\u0E07")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "overflow-x-auto" }, /* @__PURE__ */ import_react3.default.createElement("table", { className: "w-full text-left border-collapse" }, /* @__PURE__ */ import_react3.default.createElement("thead", null, /* @__PURE__ */ import_react3.default.createElement("tr", { className: "bg-slate-50 border-b border-slate-200 text-[11px] sm:text-xs font-bold text-slate-600 uppercase" }, /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 sm:px-4" }, "\u0E44\u0E0B\u0E2A\u0E4C\u0E40\u0E2A\u0E37\u0E49\u0E2D"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 sm:px-4 text-right" }, "1. \u0E2A\u0E15\u0E47\u0E2D\u0E01\u0E15\u0E31\u0E49\u0E07\u0E15\u0E49\u0E19"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 sm:px-4 text-right text-emerald-700" }, "2. \u0E08\u0E48\u0E32\u0E22\u0E2D\u0E2D\u0E01\u0E41\u0E25\u0E49\u0E27"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 sm:px-4 text-right text-blue-700" }, "3. \u0E04\u0E07\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E2B\u0E19\u0E49\u0E32\u0E07\u0E32\u0E19\u0E08\u0E23\u0E34\u0E07"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 sm:px-4 text-right text-orange-600" }, "4. \u0E22\u0E2D\u0E14\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01"))), /* @__PURE__ */ import_react3.default.createElement("tbody", { className: "divide-y divide-slate-100 text-xs sm:text-sm" }, inventoryRows.map((row) => /* @__PURE__ */ import_react3.default.createElement("tr", { key: row.size, className: "hover:bg-slate-50/80 transition" }, /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-2.5 px-3 sm:px-4 font-bold text-slate-900" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-block min-w-[44px] text-center py-0.5 px-2 rounded-lg bg-slate-100 border border-slate-200 text-xs" }, row.size)), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-2.5 px-3 sm:px-4 text-right text-slate-600 font-medium" }, row.initial), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-2.5 px-3 sm:px-4 text-right text-emerald-700 font-semibold" }, row.dispensed), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-2.5 px-3 sm:px-4 text-right" }, /* @__PURE__ */ import_react3.default.createElement(
      "span",
      {
        className: row.remaining <= 2 ? "text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-md" : "text-blue-700 font-bold"
      },
      row.remaining
    )), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-2.5 px-3 sm:px-4 text-right" }, row.backorderDemand > 0 ? /* @__PURE__ */ import_react3.default.createElement("span", { className: "px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 font-bold text-xs" }, row.backorderDemand) : /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-slate-300" }, "0"))))), /* @__PURE__ */ import_react3.default.createElement("tfoot", { className: "bg-slate-100/80 border-t-2 border-slate-200 font-bold text-xs sm:text-sm text-slate-800" }, /* @__PURE__ */ import_react3.default.createElement("tr", null, /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 sm:px-4" }, "\u0E23\u0E27\u0E21\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 (10 \u0E44\u0E0B\u0E2A\u0E4C)"), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 sm:px-4 text-right" }, inventoryTotals.initial), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 sm:px-4 text-right text-emerald-700" }, inventoryTotals.dispensed), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 sm:px-4 text-right text-blue-700" }, inventoryTotals.remaining), /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 sm:px-4 text-right text-orange-700" }, inventoryTotals.backorderDemand)))))), /* @__PURE__ */ import_react3.default.createElement("section", { className: "bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "p-4 border-b border-slate-100 space-y-3" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-2" }, /* @__PURE__ */ import_react3.default.createElement("h3", { className: "text-sm font-bold text-slate-800" }, "\u0E23\u0E32\u0E22\u0E0A\u0E37\u0E48\u0E2D\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u0E41\u0E25\u0E30\u0E1B\u0E23\u0E30\u0E27\u0E31\u0E15\u0E34\u0E01\u0E32\u0E23\u0E17\u0E33\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23"), /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600" }, "\u0E41\u0E2A\u0E14\u0E07 ", filteredStudents.length, " / ", students.length, " \u0E23\u0E32\u0E22\u0E01\u0E32\u0E23")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex gap-1.5 overflow-x-auto pb-1 sm:pb-0" }, [
      { key: "all", label: "\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14" },
      { key: "pending", label: "\u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E23\u0E31\u0E1A" },
      { key: "picked", label: "\u0E23\u0E31\u0E1A\u0E41\u0E25\u0E49\u0E27" },
      { key: "backorder", label: "\u0E25\u0E07\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01" }
    ].map((pill) => /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        key: pill.key,
        onClick: () => setStatusFilter(pill.key),
        className: `px-3 py-1.5 rounded-lg text-xs shrink-0 transition ${statusFilter === pill.key ? "font-semibold bg-slate-900 text-white" : "font-medium bg-slate-100 text-slate-600 hover:bg-slate-200"}`
      },
      pill.label
    )))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "grid grid-cols-1 sm:grid-cols-12 gap-2" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "sm:col-span-5" }, /* @__PURE__ */ import_react3.default.createElement(
      "select",
      {
        value: deptFilter,
        onChange: (e) => handleDeptChange(e.target.value),
        className: "w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      },
      /* @__PURE__ */ import_react3.default.createElement("option", { value: "all" }, "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32: \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 (", departments.length, ")"),
      departments.map((d) => /* @__PURE__ */ import_react3.default.createElement("option", { key: d, value: d }, "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32: ", d))
    )), /* @__PURE__ */ import_react3.default.createElement("div", { className: "sm:col-span-5" }, /* @__PURE__ */ import_react3.default.createElement(
      "select",
      {
        value: majorFilter,
        onChange: (e) => setMajorFilter(e.target.value),
        className: "w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 focus:bg-white text-xs sm:text-sm font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
      },
      /* @__PURE__ */ import_react3.default.createElement("option", { value: "all" }, "\u0E2A\u0E32\u0E02\u0E32\u0E27\u0E34\u0E0A\u0E32: \u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14 (", majors.length, ")"),
      majors.map((m) => /* @__PURE__ */ import_react3.default.createElement("option", { key: m, value: m }, "\u0E2A\u0E32\u0E02\u0E32: ", m))
    )), /* @__PURE__ */ import_react3.default.createElement("div", { className: "sm:col-span-2" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: clearFilters,
        className: "w-full h-full py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-[0.98] text-slate-700 text-xs font-semibold transition flex items-center justify-center gap-1"
      },
      /* @__PURE__ */ import_react3.default.createElement(X, { className: "w-3.5 h-3.5" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E25\u0E49\u0E32\u0E07\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07")
    ))), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "text",
        value: searchQuery,
        onChange: (e) => setSearchQuery(e.target.value),
        placeholder: "\u0E04\u0E49\u0E19\u0E2B\u0E32\u0E43\u0E19\u0E15\u0E32\u0E23\u0E32\u0E07: \u0E23\u0E2B\u0E31\u0E2A\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32, \u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25, \u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32, \u0E44\u0E0B\u0E2A\u0E4C \u0E2B\u0E23\u0E37\u0E2D\u0E0A\u0E37\u0E48\u0E2D\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48...",
        className: "w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement("div", { className: "overflow-x-auto" }, /* @__PURE__ */ import_react3.default.createElement("table", { className: "w-full text-left border-collapse" }, /* @__PURE__ */ import_react3.default.createElement("thead", null, /* @__PURE__ */ import_react3.default.createElement("tr", { className: "bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-600 uppercase" }, /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-4" }, "\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3" }, "\u0E20\u0E32\u0E04\u0E27\u0E34\u0E0A\u0E32 / \u0E2A\u0E32\u0E02\u0E32"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3 text-center" }, "\u0E44\u0E0B\u0E2A\u0E4C\u0E40\u0E14\u0E34\u0E21"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-3" }, "\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19"), /* @__PURE__ */ import_react3.default.createElement("th", { className: "py-3 px-4" }, "\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48\u0E1C\u0E39\u0E49\u0E17\u0E33\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 & \u0E40\u0E27\u0E25\u0E32"))), /* @__PURE__ */ import_react3.default.createElement("tbody", { className: "divide-y divide-slate-100 text-xs sm:text-sm" }, filteredStudents.length === 0 ? /* @__PURE__ */ import_react3.default.createElement("tr", null, /* @__PURE__ */ import_react3.default.createElement("td", { colSpan: 5, className: "py-8 text-center text-xs text-slate-400" }, "\u0E44\u0E21\u0E48\u0E1E\u0E1A\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32\u0E15\u0E32\u0E21\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02\u0E15\u0E31\u0E27\u0E01\u0E23\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E40\u0E25\u0E37\u0E2D\u0E01")) : filteredStudents.map((s) => /* @__PURE__ */ import_react3.default.createElement(
      "tr",
      {
        key: s.studentId,
        onClick: () => onSelectStudent(s.studentId),
        className: "hover:bg-blue-50/40 cursor-pointer transition"
      },
      /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-4" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-xs font-bold text-blue-700" }, s.studentId), /* @__PURE__ */ import_react3.default.createElement("div", { className: "font-semibold text-slate-900" }, s.fullName)),
      /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-slate-700" }, s.department), /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-[11px] text-slate-400" }, s.major)),
      /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3 text-center" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "inline-block px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-800 text-xs" }, s.originalSize)),
      /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-3" }, /* @__PURE__ */ import_react3.default.createElement(StatusBadge, { status: s.status }), s.backorderSize && /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-[11px] text-orange-700 font-semibold mt-0.5" }, "\u0E02\u0E2D\u0E40\u0E01\u0E47\u0E1A\u0E15\u0E01: ", s.backorderSize)),
      /* @__PURE__ */ import_react3.default.createElement("td", { className: "py-3 px-4" }, s.staffName ? /* @__PURE__ */ import_react3.default.createElement(import_react3.default.Fragment, null, /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-xs font-medium text-slate-800" }, s.staffName), /* @__PURE__ */ import_react3.default.createElement("div", { className: "text-[11px] text-slate-400" }, s.staffEmail, " \u2022 ", s.updatedAt)) : /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-xs text-slate-400" }, "- \u0E22\u0E31\u0E07\u0E44\u0E21\u0E48\u0E21\u0E35\u0E23\u0E32\u0E22\u0E01\u0E32\u0E23 -"))
    )))))), /* @__PURE__ */ import_react3.default.createElement("footer", { className: "pt-4 pb-8 text-center space-y-2" }, /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-[11px] text-slate-400" }, "\u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E41\u0E01\u0E19\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32 (Component-Based React) \u2022 \u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E16\u0E39\u0E01\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34\u0E1A\u0E19\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C"), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => setShowResetModal(true),
        className: "text-[11px] text-slate-400 hover:text-rose-600 underline decoration-dotted transition"
      },
      "\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 (Reset Demo Data)"
    ))), showResetModal && /* @__PURE__ */ import_react3.default.createElement("div", { className: "fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/75 p-4" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-white w-full max-w-sm rounded-2xl p-5 shadow-xl space-y-4" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center gap-3 text-rose-600" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0" }, /* @__PURE__ */ import_react3.default.createElement(TriangleAlert, { className: "w-6 h-6" })), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("h4", { className: "font-bold text-slate-900 text-sm" }, "\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E01\u0E32\u0E23\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E17\u0E14\u0E2A\u0E2D\u0E1A?"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-xs text-slate-500 mt-0.5" }, "\u0E1B\u0E23\u0E30\u0E27\u0E31\u0E15\u0E34\u0E01\u0E32\u0E23\u0E2A\u0E41\u0E01\u0E19\u0E41\u0E25\u0E30\u0E2A\u0E15\u0E47\u0E2D\u0E01\u0E17\u0E31\u0E49\u0E07\u0E2B\u0E21\u0E14\u0E08\u0E30\u0E16\u0E39\u0E01\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15\u0E01\u0E25\u0E31\u0E1A\u0E40\u0E1B\u0E47\u0E19\u0E04\u0E48\u0E32\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 (\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32 20 \u0E04\u0E19)"))), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex gap-2 pt-1" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => setShowResetModal(false),
        className: "flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs"
      },
      "\u0E22\u0E01\u0E40\u0E25\u0E34\u0E01"
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        onClick: () => {
          onResetDemo();
          setShowResetModal(false);
        },
        className: "flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs"
      },
      "\u0E22\u0E37\u0E19\u0E22\u0E31\u0E19\u0E23\u0E35\u0E40\u0E0B\u0E47\u0E15"
    )))));
  }
