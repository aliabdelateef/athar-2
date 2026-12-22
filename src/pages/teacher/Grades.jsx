import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useStaffData } from "../../lib/useStaffData";
import { fmtDate, scoreColor } from "../../lib/utils";

export default function Grades() {
  const { d, err, reload } = useStaffData();
  const [f, setF] = useState({ student: "", subject: "", name: "", score: "" });
  const [filter, setFilter] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;

  const names = Object.fromEntries(d.students.map((s) => [s.id, s.full_name || "طالب"]));
  const subjNames = Object.fromEntries(d.subjects.map((s) => [s.id, s.name]));

  const add = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from("grades").insert({
      student_id: f.student, subject_id: f.subject, assessment_name: f.name.trim(), score: Number(f.score),
    });
    if (error) return setMsg({ type: "error", text: "تعذّر حفظ الدرجة" });
    setMsg({ type: "ok", text: "تم حفظ الدرجة" });
    setF({ ...f, name: "", score: "" });
    reload();
  };
  const update = async (g, v) => {
    const n = Number(v);
    if (Number.isNaN(n) || n < 0 || n > 100 || n === g.score) return;
    const { error } = await supabase.from("grades").update({ score: n }).eq("id", g.id);
    setMsg(error ? { type: "error", text: "تعذّر تعديل الدرجة" } : { type: "ok", text: "تم تعديل الدرجة" });
    reload();
  };
  const remove = async (id) => {
    const { error } = await supabase.from("grades").delete().eq("id", id);
    setMsg(error ? { type: "error", text: "تعذّر حذف الدرجة" } : { type: "ok", text: "تم حذف الدرجة" });
    reload();
  };

  const shown = d.grades.filter((g) => !filter || g.subject_id === filter).slice(0, 40);

  return (
    <>
      <h1 className="title">الدرجات</h1>
      {msg.text && <p className={msg.type === "error" ? "error" : "ok"} role="status">{msg.text}</p>}
      <form className="card add" onSubmit={add}>
        <select required value={f.student} onChange={(e) => setF({ ...f, student: e.target.value })} aria-label="الطالب">
          <option value="">الطالب</option>
          {d.students.map((s) => <option key={s.id} value={s.id}>{s.full_name || "طالب"}</option>)}
        </select>
        <select required value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} aria-label="المادة">
          <option value="">المادة</option>
          {d.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input required placeholder="اسم التقييم" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input required type="number" min="0" max="100" placeholder="من 100" value={f.score} onChange={(e) => setF({ ...f, score: e.target.value })} />
        <button className="btn">حفظ الدرجة</button>
      </form>

      <section className="card">
        <div className="row between">
          <h3>سجل الدرجات</h3>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="تصفية بالمادة">
            <option value="">كل المواد</option>
            {d.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        {shown.length === 0 && <p className="empty">لا توجد درجات.</p>}
        <ul className="glist">
          {shown.map((g) => (
            <li key={g.id}>
              <span>{names[g.student_id] || "طالب"} · {subjNames[g.subject_id] || "—"}<small>{g.assessment_name} · {fmtDate(g.created_at)}</small></span>
              <span className="row">
                <input className="score-in" type="number" min="0" max="100" defaultValue={g.score}
                  style={{ color: scoreColor(g.score) }} aria-label="تعديل الدرجة"
                  onBlur={(e) => update(g, e.target.value)} />
                <button className="icon-btn" onClick={() => remove(g.id)} aria-label="حذف الدرجة">✕</button>
              </span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}