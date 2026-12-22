import { useState } from "react";
import Focus from "../../components/Focus";
import { summarize, useStudentData } from "../../lib/useStudentData";
import { COLORS, scoreColor } from "../../lib/utils";

const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"];

// الخطة الأسبوعية: كل مادة تأخذ وقتًا أكبر كلما كانت درجتها أقل. الوحدة = جلسة 25 دقيقة
function buildPlan(subjects, minutes) {
  const units = Math.max(subjects.length, Math.round(minutes / 25));
  const w = subjects.map((s) => 110 - s.score);
  const total = w.reduce((a, b) => a + b, 0);
  const alloc = subjects
    .map((s, i) => ({ ...s, units: Math.max(1, Math.round((w[i] / total) * units)) }))
    .sort((a, b) => a.score - b.score);
  const days = Array.from({ length: DAYS.length }, () => []);
  let k = 0;
  alloc.forEach((s) => { for (let u = 0; u < s.units; u++) { days[k % days.length].push(s); k++; } });
  return { alloc, days };
}

export default function Plan() {
  const { d, err } = useStudentData();
  const [minutes, setMinutes] = useState(300);
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;
  const { bySubject } = summarize(d);

  return (
    <>
      <h1 className="title">الخطة الذكية</h1>
      <div className="two">
        <section className="card">
          <h3>كم تذاكر في الأسبوع؟</h3>
          <select value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} aria-label="وقت المذاكرة الأسبوعي">
            <option value={150}>ساعتان ونصف</option>
            <option value={300}>5 ساعات</option>
            <option value={450}>7 ساعات ونصف</option>
          </select>
          <p className="muted">تُوزَّع الجلسات (25 دقيقة لكل جلسة) حسب مستواك: المادة الأضعف تأخذ جلسات أكثر.</p>
        </section>
        <Focus />
      </div>

      {bySubject.length === 0 ? (
        <p className="card empty">تحتاج درجات في مادة واحدة على الأقل لبناء خطتك.</p>
      ) : (() => {
        const { alloc, days } = buildPlan(bySubject, minutes);
        return (
          <>
            <section className="card">
              <h3>أولوياتك</h3>
              {alloc.map((s, i) => (
                <div className="subj" key={s.id}>
                  <div className="row between">
                    <b>{s.name}</b>
                    <span>{s.units} جلسات · <span style={{ color: scoreColor(s.score) }}>{s.score}%</span></span>
                  </div>
                  <div className="bar"><i style={{ width: `${s.score}%`, background: COLORS[i % 5] }} /></div>
                </div>
              ))}
            </section>
            <section className="plan">
              {days.map((list, i) => (
                <div className="card day" key={DAYS[i]}>
                  <h3>{DAYS[i]}</h3>
                  {list.length === 0 && <small>راحة</small>}
                  {list.map((s, k) => (
                    <span className="chip" key={k} style={{ background: COLORS[alloc.indexOf(s) % 5] }}>{s.name} · 25د</span>
                  ))}
                </div>
              ))}
            </section>
          </>
        );
      })()}
    </>
  );
}