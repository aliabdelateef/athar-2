import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { studentRows, useStaffData } from "../../lib/useStaffData";
import { COLORS, avg, fmtDate, scoreColor } from "../../lib/utils";

function Detail({ s, d, reload }) {
  const gs = d.grades.filter((g) => g.student_id === s.id);
  const bySub = d.subjects
    .map((x) => {
      const a = gs.filter((g) => g.subject_id === x.id);
      return { ...x, score: avg(a.map((g) => g.score)), n: a.length };
    })
    .filter((x) => x.n);
  const tasks = d.tasks.filter((t) => t.student_id === s.id);
  const [t, setT] = useState({ title: "", subject: "", due: "" });
  const [msg, setMsg] = useState("");

  const assign = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from("tasks").insert({
      student_id: s.id, title: t.title.trim(), subject_id: t.subject || null, due_date: t.due || null,
    });
    if (error) return setMsg("تعذّر تعيين المهمة");
    setMsg("تم تعيين المهمة للطالب");
    setT({ title: "", subject: "", due: "" });
    reload();
  };

  return (
    <div className="detail enter">
      <div>
        <h3>مستواه في المواد</h3>
        {bySub.length === 0 && <p className="empty">لا توجد درجات بعد.</p>}
        {bySub.map((x, i) => (
          <div className="subj" key={x.id}>
            <div className="row between"><span>{x.name}</span><b>{x.score}%</b></div>
            <div className="bar"><i style={{ width: `${x.score}%`, background: COLORS[i % 5] }} /></div>
          </div>
        ))}
        <small>آخر تقييم: {gs[0] ? `${gs[0].assessment_name} (${fmtDate(gs[0].created_at)})` : "—"} · مهام مكتملة {tasks.filter((x) => x.is_completed).length}/{tasks.length}</small>
      </div>
      <form className="form" onSubmit={assign}>
        <h3>تعيين مهمة</h3>
        <input required placeholder="عنوان المهمة" value={t.title} onChange={(e) => setT({ ...t, title: e.target.value })} />
        <select value={t.subject} onChange={(e) => setT({ ...t, subject: e.target.value })} aria-label="المادة">
          <option value="">بدون مادة</option>
          {d.subjects.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <input type="date" value={t.due} onChange={(e) => setT({ ...t, due: e.target.value })} aria-label="الموعد" />
        <button className="btn">تعيين</button>
        {msg && <small role="status">{msg}</small>}
      </form>
    </div>
  );
}

export default function Students() {
  const { d, err, reload } = useStaffData();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;

  const rows = studentRows(d)
    .filter((r) => r.name.includes(q.trim()))
    .sort((a, b) => a.avg - b.avg);

  return (
    <>
      <h1 className="title">الطلاب</h1>
      <input className="search" placeholder="ابحث باسم الطالب" value={q} onChange={(e) => setQ(e.target.value)} />
      {rows.length === 0 && <p className="card empty">لا يوجد طلاب مطابقون.</p>}
      {rows.map((r) => (
        <section className="card" key={r.id}>
          <button className="rowbtn" onClick={() => setOpen(open === r.id ? null : r.id)} aria-expanded={open === r.id}>
            <span className="avatar sm">{r.name[0]}</span>
            <span className="grow">
              <b>{r.name}</b>
              <div className="bar"><i style={{ width: `${r.avg}%`, background: scoreColor(r.avg) }} /></div>
            </span>
            <span>{r.n ? `${r.avg}%` : "بدون درجات"}<small>مهام {r.done}/{r.total}</small></span>
          </button>
          {open === r.id && <Detail s={r} d={d} reload={reload} />}
        </section>
      ))}
    </>
  );
}