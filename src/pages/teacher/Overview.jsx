import CountUp from "../../components/CountUp";
import { useAuth } from "../../context/AuthContext";
import { studentRows, useStaffData } from "../../lib/useStaffData";
import { COLORS, avg, fmtDate, scoreColor } from "../../lib/utils";

export default function Overview() {
  const { profile } = useAuth();
  const { d, err } = useStaffData();
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;

  const rows = studentRows(d);
  const withGrades = rows.filter((r) => r.n);
  const needHelp = withGrades.filter((r) => r.avg < 60).sort((a, b) => a.avg - b.avg);
  const done = d.tasks.filter((t) => t.is_completed).length;
  const rate = d.tasks.length ? Math.round((done / d.tasks.length) * 100) : 0;
  const names = Object.fromEntries(d.students.map((s) => [s.id, s.full_name || "طالب"]));
  const subjNames = Object.fromEntries(d.subjects.map((s) => [s.id, s.name]));
  const subjAvgs = d.subjects
    .map((s) => ({ ...s, score: avg(d.grades.filter((g) => g.subject_id === s.id).map((g) => g.score)), n: d.grades.filter((g) => g.subject_id === s.id).length }))
    .filter((s) => s.n);

  return (
    <>
      <header className="pagehead">
        <div><p className="muted">لوحة المعلم</p><h1 className="title">أهلًا، {profile.full_name}</h1></div>
      </header>

      <div className="stats four">
        <div className="card stat lift"><small>الطلاب</small><b><CountUp to={rows.length} /></b></div>
        <div className="card stat lift"><small>متوسط الدرجات</small><b>{d.grades.length ? <CountUp to={avg(d.grades.map((g) => g.score))} suffix="%" /> : "—"}</b></div>
        <div className="card stat lift"><small>يحتاجون دعمًا</small><b style={{ color: needHelp.length ? "#ee6f8f" : undefined }}><CountUp to={needHelp.length} /></b></div>
        <div className="card stat lift"><small>إنجاز المهام</small><b><CountUp to={rate} suffix="%" /></b></div>
      </div>

      <div className="two">
        <section className="card">
          <h3>متوسط كل مادة</h3>
          {subjAvgs.length === 0 ? <p className="empty">أضف درجات لتظهر المقارنة.</p> : (
            <div className="vchart">
              {subjAvgs.map((s, i) => (
                <div className="vcol" key={s.id}>
                  <b>{s.score}</b>
                  <div className="vtrack"><i style={{ height: `${s.score}%`, background: COLORS[i % 5], "--i": i }} /></div>
                  <small>{s.name}</small>
                </div>
              ))}
            </div>
          )}
        </section>
        <section className="card">
          <h3>طلاب يحتاجون دعمًا</h3>
          {needHelp.length === 0 && <p className="empty">لا يوجد طلاب تحت 60%.</p>}
          {needHelp.slice(0, 5).map((r) => (
            <div className="subj" key={r.id}>
              <div className="row between"><b>{r.name}</b><span style={{ color: scoreColor(r.avg) }}>{r.avg}%</span></div>
              <div className="bar"><i style={{ width: `${r.avg}%`, background: scoreColor(r.avg) }} /></div>
            </div>
          ))}
        </section>
      </div>

      <section className="card">
        <h3>آخر الدرجات المسجّلة</h3>
        {d.grades.length === 0 && <p className="empty">لا توجد درجات بعد.</p>}
        <ul className="glist">
          {d.grades.slice(0, 6).map((g) => (
            <li key={g.id}>
              <span>{names[g.student_id] || "طالب"} · {subjNames[g.subject_id] || "—"}<small>{g.assessment_name} · {fmtDate(g.created_at)}</small></span>
              <b style={{ color: scoreColor(g.score) }}>{g.score}</b>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}