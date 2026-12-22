export const COLORS = ["#6d5ef0", "#1fb5a3", "#f0a93e", "#ee6f8f", "#4aa3ff"];

export const avg = (xs) =>
  xs.length ? Math.round(xs.reduce((a, x) => a + Number(x), 0) / xs.length) : 0;

export const fmtDate = (d) =>
  d ? new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long" }).format(new Date(d)) : "بدون موعد";

export const scoreColor = (s) => (s >= 85 ? "#1fb5a3" : s >= 65 ? "#6d5ef0" : "#ee6f8f");

export const isStaff = (role) => role === "teacher" || role === "admin";
export const homeFor = (role) => (isStaff(role) ? "/teacher" : "/student");
export const levelOf = (xp) => ({ level: Math.floor(xp / 200) + 1, into: xp % 200 });