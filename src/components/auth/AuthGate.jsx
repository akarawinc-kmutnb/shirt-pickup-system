import React, { useState } from 'react';
import { Shirt, Zap } from 'lucide-react';
import { AuthService } from '../../services/authService';
import { SoundFX } from '../../services/soundFX';

export default function AuthGate({ onAuthenticated, onNotify }) {
    const [tab, setTab] = (0, import_react3.useState)("login");
    const [email, setEmail] = (0, import_react3.useState)("");
    const [password, setPassword] = (0, import_react3.useState)("");
    const [remember, setRemember] = (0, import_react3.useState)(true);
    const [regName, setRegName] = (0, import_react3.useState)("");
    const [regEmail, setRegEmail] = (0, import_react3.useState)("");
    const [regPassword, setRegPassword] = (0, import_react3.useState)("");
    const handleLoginSubmit = (e) => {
      e.preventDefault();
      try {
        const staff = AuthService.login(email, password, remember);
        SoundFX.playSuccessBeep();
        onNotify(`\u0E22\u0E34\u0E19\u0E14\u0E35\u0E15\u0E49\u0E2D\u0E19\u0E23\u0E31\u0E1A ${staff.name}`, "success");
        onAuthenticated(staff);
      } catch (err) {
        SoundFX.playErrorBuzz();
        onNotify(err.message, "error");
      }
    };
    const handleDemoLogin = () => {
      try {
        const staff = AuthService.login("staff@university.ac.th", "123456", true);
        SoundFX.playSuccessBeep();
        onNotify(`\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: ${staff.name}`, "success");
        onAuthenticated(staff);
      } catch (err) {
        onNotify(err.message, "error");
      }
    };
    const handleRegisterSubmit = (e) => {
      e.preventDefault();
      try {
        const staff = AuthService.register(regName, regEmail, regPassword);
        SoundFX.playSuccessBeep();
        onNotify(`\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08: ${staff.name}`, "success");
        onAuthenticated(staff);
      } catch (err) {
        SoundFX.playErrorBuzz();
        onNotify(err.message, "error");
      }
    };
    return /* @__PURE__ */ import_react3.default.createElement("div", { className: "min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "bg-blue-700 px-6 py-7 text-white text-center" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-14 h-14 bg-white/15 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-3 border border-white/20" }, /* @__PURE__ */ import_react3.default.createElement(Shirt, { className: "w-8 h-8 text-white" })), /* @__PURE__ */ import_react3.default.createElement("h1", { className: "text-xl font-bold tracking-tight" }, "\u0E23\u0E30\u0E1A\u0E1A\u0E2A\u0E41\u0E01\u0E19\u0E23\u0E31\u0E1A\u0E40\u0E2A\u0E37\u0E49\u0E2D\u0E19\u0E31\u0E01\u0E28\u0E36\u0E01\u0E29\u0E32"), /* @__PURE__ */ import_react3.default.createElement("p", { className: "text-blue-100 text-xs mt-1" }, "University Shirt Pickup & Check-in System (Component-Based)")), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex border-b border-slate-200 bg-slate-50" }, /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => setTab("login"),
        className: `flex-1 py-3.5 text-sm transition-all ${tab === "login" ? "font-semibold text-blue-700 border-b-2 border-blue-600 bg-white" : "font-medium text-slate-500 hover:text-slate-700"}`
      },
      "\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48"
    ), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: () => setTab("register"),
        className: `flex-1 py-3.5 text-sm transition-all ${tab === "register" ? "font-semibold text-blue-700 border-b-2 border-blue-600 bg-white" : "font-medium text-slate-500 hover:text-slate-700"}`
      },
      "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E43\u0E2B\u0E21\u0E48"
    )), tab === "login" ? /* @__PURE__ */ import_react3.default.createElement("form", { onSubmit: handleLoginSubmit, className: "p-6 space-y-4" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5" }, "\u0E2D\u0E35\u0E40\u0E21\u0E25\u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48 (Email)"), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "email",
        required: true,
        value: email,
        onChange: (e) => setEmail(e.target.value),
        placeholder: "staff@university.ac.th",
        className: "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5" }, "\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19 (Password)"), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "password",
        required: true,
        value: password,
        onChange: (e) => setPassword(e.target.value),
        placeholder: "\u2022\u2022\u2022\u2022\u2022\u2022",
        className: "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement("div", { className: "flex items-center justify-between pt-1" }, /* @__PURE__ */ import_react3.default.createElement("label", { className: "inline-flex items-center gap-2 cursor-pointer select-none" }, /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "checkbox",
        checked: remember,
        onChange: (e) => setRemember(e.target.checked),
        className: "w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-slate-300"
      }
    ), /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-xs text-slate-600 font-medium" }, "\u0E08\u0E14\u0E08\u0E33\u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A")), /* @__PURE__ */ import_react3.default.createElement("span", { className: "text-[11px] text-slate-400" }, "React AuthService")), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "submit",
        className: "w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold rounded-xl shadow-md transition-all text-sm"
      },
      "\u0E40\u0E02\u0E49\u0E32\u0E2A\u0E39\u0E48\u0E23\u0E30\u0E1A\u0E1A (Login)"
    ), /* @__PURE__ */ import_react3.default.createElement("div", { className: "relative py-2" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "absolute inset-0 flex items-center" }, /* @__PURE__ */ import_react3.default.createElement("div", { className: "w-full border-t border-slate-200" })), /* @__PURE__ */ import_react3.default.createElement("div", { className: "relative flex justify-center text-xs" }, /* @__PURE__ */ import_react3.default.createElement("span", { className: "px-3 bg-white text-slate-400" }, "\u0E2B\u0E23\u0E37\u0E2D\u0E17\u0E14\u0E2A\u0E2D\u0E1A\u0E23\u0E30\u0E1A\u0E1A\u0E17\u0E31\u0E19\u0E17\u0E35"))), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "button",
        onClick: handleDemoLogin,
        className: "w-full py-3 px-4 bg-emerald-50 hover:bg-emerald-100 active:scale-[0.99] text-emerald-800 border border-emerald-200 font-semibold rounded-xl transition-all text-xs flex items-center justify-center gap-2"
      },
      /* @__PURE__ */ import_react3.default.createElement(Zap, { className: "w-4 h-4 text-emerald-600" }),
      /* @__PURE__ */ import_react3.default.createElement("span", null, "\u0E40\u0E02\u0E49\u0E32\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E14\u0E48\u0E27\u0E19\u0E14\u0E49\u0E27\u0E22\u0E1A\u0E31\u0E0D\u0E0A\u0E35\u0E17\u0E14\u0E2A\u0E2D\u0E1A (Demo Staff)")
    )) : /* @__PURE__ */ import_react3.default.createElement("form", { onSubmit: handleRegisterSubmit, className: "p-6 space-y-4" }, /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5" }, "\u0E0A\u0E37\u0E48\u0E2D-\u0E19\u0E32\u0E21\u0E2A\u0E01\u0E38\u0E25 \u0E40\u0E08\u0E49\u0E32\u0E2B\u0E19\u0E49\u0E32\u0E17\u0E35\u0E48 (\u0E41\u0E2A\u0E14\u0E07\u0E15\u0E2D\u0E19\u0E08\u0E48\u0E32\u0E22\u0E40\u0E2A\u0E37\u0E49\u0E2D)"), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "text",
        required: true,
        value: regName,
        onChange: (e) => setRegName(e.target.value),
        placeholder: "\u0E40\u0E0A\u0E48\u0E19 \u0E19.\u0E2A.\u0E43\u0E08\u0E14\u0E35 \u0E21\u0E35\u0E2A\u0E38\u0E02 (\u0E1D\u0E48\u0E32\u0E22\u0E17\u0E30\u0E40\u0E1A\u0E35\u0E22\u0E19)",
        className: "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5" }, "\u0E2D\u0E35\u0E40\u0E21\u0E25 (Email)"), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "email",
        required: true,
        value: regEmail,
        onChange: (e) => setRegEmail(e.target.value),
        placeholder: "name@university.ac.th",
        className: "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement("div", null, /* @__PURE__ */ import_react3.default.createElement("label", { className: "block text-xs font-semibold text-slate-600 uppercase tracking-wider mb-1.5" }, "\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19 (\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22 4 \u0E15\u0E31\u0E27\u0E2D\u0E31\u0E01\u0E29\u0E23)"), /* @__PURE__ */ import_react3.default.createElement(
      "input",
      {
        type: "password",
        required: true,
        minLength: 4,
        value: regPassword,
        onChange: (e) => setRegPassword(e.target.value),
        placeholder: "\u0E15\u0E31\u0E49\u0E07\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19",
        className: "w-full px-4 py-3 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      }
    )), /* @__PURE__ */ import_react3.default.createElement(
      "button",
      {
        type: "submit",
        className: "w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold rounded-xl shadow-md transition-all text-sm"
      },
      "\u0E2A\u0E21\u0E31\u0E04\u0E23\u0E2A\u0E21\u0E32\u0E0A\u0E34\u0E01\u0E41\u0E25\u0E30\u0E40\u0E02\u0E49\u0E32\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19"
    ))));
  }
