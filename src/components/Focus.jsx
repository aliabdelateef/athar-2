import { useEffect, useState } from "react";

const TOTAL = 1500;

export default function Focus() {
  const [left, setLeft] = useState(TOTAL);
  const [run, setRun] = useState(false);

  useEffect(() => {
    if (!run) return;
    const t = setInterval(() => setLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [run]);

  const finished = left <= 0;
  const r = 62, c = 2 * Math.PI * r;
  const shown = Math.max(left, 0);
  const mm = String(Math.floor(shown / 60)).padStart(2, "0");
  const ss = String(shown % 60).padStart(2, "0");

  return (
    <div className="card center">
      <h3>جلسة تركيز</h3>
      <div className="ring">
        <svg width="150" height="150" aria-hidden="true">
          <circle cx="75" cy="75" r={r} className="ring-bg" strokeWidth="12" />
          <circle cx="75" cy="75" r={r} className="ring-fg" strokeWidth="12" stroke="#1fb5a3"
            strokeDasharray={c} strokeDashoffset={c * (shown / TOTAL)} />
        </svg>
        <div className="ring-label"><b className="time">{mm}:{ss}</b></div>
      </div>
      {finished ? <p className="ok">أحسنت! أنهيت جلسة تركيز كاملة.</p> : <small>25 دقيقة بدون مشتتات</small>}
      <div className="row">
        <button className="btn" onClick={() => { if (finished) setLeft(TOTAL); setRun(!run && !finished); }}>
          {run ? "إيقاف مؤقت" : finished ? "جلسة جديدة" : "ابدأ"}
        </button>
        <button className="btn ghost" onClick={() => { setRun(false); setLeft(TOTAL); }}>إعادة</button>
      </div>
    </div>
  );
}