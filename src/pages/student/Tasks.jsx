import { useState } from "react";
import Confetti from "../../components/Confetti";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";
import { useStudentData } from "../../lib/useStudentData";
import { fmtDate } from "../../lib/utils";

const FILTERS = [["all", "الكل"], ["open", "قيد التنفيذ"], ["done", "مكتملة"]];

export default function Tasks() {
  const { user } = useAuth();
  const { d, setD, err, reload } = useStudentData();
  const [filter, setFilter] = useState("all");
  const [form, setForm] = useState({ title: "", subject: "", due: "" });
  const [burst, setBurst] = useState(false);
  const [msg, setMsg] = useState("");

  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;

  const toggle = async (t) => {
    const next = !t.is_completed;
    setD((p) => ({ ...p, tasks: p.tasks.map((x) => (x.id === t.id ? { ...x, is_completed: next } : x)) }));
    if (next) { setBurst(true); setTimeout(() => setBurst(false), 2400); }
    const { error } = await supabase.from("tasks").update({ is_completed: next }).eq("id", t.id);
    if (error) reload();
  };

  const remove = async (id) => {
    setD((p) => ({ ...p, tasks: p.tasks.filter((x) => x.id !== id) }));
    const { error } = await supabase.from("tasks").delete().eq("id", id);
    if (error) { setMsg("تعذّر حذف المهمة"); reload(); }
  };

  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const { error } = await supabase.from("tasks").insert({
      student_id: user.id, title: form.title.trim(), subject_id: form.subject || null, due_date: form.due || null,
    });
    if (error) return setMsg("تعذّر إضافة المهمة");
    setMsg(""); setForm({ title: "", subject: "", due: "" }); reload();
  };

  const shown = d.tasks.filter((t) => filter === "all" || (filter === "done") === t.is_completed);
  const done = d.tasks.filter((t) => t.is_completed).length;
  const pct = d.tasks.length ? Math.round((done / d.tasks.length) * 100) : 0;

  return (
    <>
      {burst && <Confetti />}
      <h1 className="title">مهامي</h1>
      <div className="card">
        <div className="row between"><b>التقدم: {done} من {d.tasks.length}</b><span>{pct}%</span></div>
        <div className="bar"><i style={{ width: `${pct}%`, background: "#1fb5a3" }} /></div>
        <div className="tabs">
          {FILTERS.map(([k, l]) => (
            <button key={k} className={`tab ${filter === k ? "on" : ""}`} onClick={() => setFilter(k)}>{l}</button>
          ))}
        </div>
        {msg && <p className="error" role="alert">{msg}</p>}
        {shown.length === 0 && <p className="empty">لا توجد مهام في هذا القسم.</p>}
        {shown.map((t) => (
          <div className={`task ${t.is_completed ? "done" : ""}`} key={t.id}>
            <input type="checkbox" checked={t.is_completed} onChange={() => toggle(t)} aria-label={t.title} />
            <span><b>{t.title}</b><small>{t.subjects?.name || "عام"} · {fmtDate(t.due_date)}</small></span>
            <button className="icon-btn" onClick={() => remove(t.id)} aria-label="حذف المهمة">✕</button>
          </div>
        ))}
      </div>
      <form className="card add" onSubmit={add}>
        <input placeholder="مهمة جديدة" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
        <select value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} aria-label="المادة">
          <option value="">بدون مادة</option>
          {d.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} aria-label="الموعد" />
        <button className="btn">إضافة</button>
      </form>
    </>
  );
}