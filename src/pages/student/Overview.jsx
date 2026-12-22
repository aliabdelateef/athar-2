import { Link } from "react-router-dom";
import CountUp from "../../components/CountUp";
import { useAuth } from "../../context/AuthContext";
import { summarize, useStudentData } from "../../lib/useStudentData";
import { fmtDate, levelOf, scoreColor } from "../../lib/utils";

export default function Overview() {
  const { profile } = useAuth();
  const { d, err } = useStudentData();
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ تحميل أثرك…</p>;

  const { overall, weakest, done, xp } = summarize(d);
  const { level, into } = levelOf(xp);
  const trail = d.grades.slice(-8);
  const pending = d.tasks.filter((t) => !t.is_completed).slice(0, 4);
  const hour = new Date().getHours();
  const greet = hour < 12 ? "صباح الخير" : hour < 18 ? "نهارك سعيد" : "مساء الخير";

  return (
    <>
      <header className="pagehead">
        <div><p className="muted">{greet}</p><h1 className="title">{profile.full_name}</h1></div>
        <div className="levelbox">
          <b>المستوى {level}</b>
          <div className="bar"><i style={{ width: `${(into / 200) * 100}%` }} /></div>
          <small>{xp} نقطة · {200 - into} للمستوى التالي</small>
        </div>
      </header>

      <div className="stats">
        <div className="card stat lift"><small>المعدل العام</small>
          <b style={{ color: scoreColor(overall) }}>{d.grades.length ? <CountUp to={overall} suffix="%" /> : "—"}</b></div>
        <div className="card stat lift"><small>المهام المكتملة</small>
          <b><CountUp to={done} /><span> / {d.tasks.length}</span></b></div>
        <div className="card stat lift"><small>اختبارات أنجزتها</small><b><CountUp to={d.attempts.length} /></b></div>
      </div>

      {weakest && (
        <div className="insight">
          <h3>اقتراح اليوم</h3>
          <p>
            {weakest.score >= 85
              ? `مستواك ممتاز في كل المواد. أقل مادة عندك هي ${weakest.name} (${weakest.score}%)، وراجعها لتحافظ على مستواك.`
              : `ابدأ بمادة ${weakest.name}، متوسطك فيها ${weakest.score}%. خصّص لها 25 دقيقة مراجعة اليوم.`}
          </p>
          <Link className="btn light" to="/student/plan">شاهد خطتك الأسبوعية</Link>
        </div>
      )}

      <section className="card">
        <h3>مسار درجاتك</h3>
        {trail.length === 0 ? (
          <p className="empty">لا توجد درجات بعد. ستظهر هنا عندما يضيفها معلمك.</p>
        ) : (
          <div className="trail-row">
            {trail.map((g, i) => (
              <div className="trail-item" key={g.id} title={`${g.assessment_name}: ${g.score}`}>
                <span className="dot pop" style={{ width: 14 + g.score * 0.5, height: 14 + g.score * 0.5, background: scoreColor(g.score), "--i": i }} />
                <small>{g.score}</small>
                <small className="clip">{g.assessment_name}</small>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="card">
        <div className="row between"><h3>مهامك القادمة</h3><Link to="/student/tasks">كل المهام</Link></div>
        {pending.length === 0 && <p className="empty">لا توجد مهام معلّقة. أحسنت!</p>}
        {pending.map((t) => (
          <div className="task plain" key={t.id}>
            <span><b>{t.title}</b><small>{t.subjects?.name || "عام"}</small></span>
            <small>{fmtDate(t.due_date)}</small>
          </div>
        ))}
      </section>
    </>
  );
}