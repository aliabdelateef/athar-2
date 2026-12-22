import { summarize, useStudentData } from "../../lib/useStudentData";
import { COLORS, fmtDate, scoreColor } from "../../lib/utils";

export default function Subjects() {
  const { d, err } = useStudentData();
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;
  const { bySubject } = summarize(d);

  return (
    <>
      <h1 className="title">موادي</h1>
      {bySubject.length === 0 && <p className="card empty">لم تُسجَّل لك درجات في أي مادة بعد.</p>}
      <div className="two">
        {bySubject.map((s, i) => {
          const gs = d.grades.filter((g) => g.subject_id === s.id);
          const trend = gs.length > 1 ? gs[gs.length - 1].score - gs[0].score : 0;
          return (
            <section className="card lift" key={s.id}>
              <div className="row between">
                <h3>{s.name}</h3>
                <span className="pill" style={{ background: scoreColor(s.score) }}>{s.score}%</span>
              </div>
              <div className="bar"><i style={{ width: `${s.score}%`, background: COLORS[i % 5] }} /></div>
              {gs.length > 1 && (
                <small className={trend >= 0 ? "ok" : "error"}>
                  {trend >= 0 ? "↑" : "↓"} {Math.abs(trend)} نقطة منذ أول تقييم
                </small>
              )}
              <ul className="glist">
                {[...gs].reverse().map((g) => (
                  <li key={g.id}>
                    <span>{g.assessment_name}<small>{fmtDate(g.created_at)}</small></span>
                    <b style={{ color: scoreColor(g.score) }}>{g.score}</b>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}