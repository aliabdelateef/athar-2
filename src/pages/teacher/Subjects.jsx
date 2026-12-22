import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useStaffData } from "../../lib/useStaffData";

export default function Subjects() {
  const { d, err, reload } = useStaffData();
  const [name, setName] = useState("");
  const [msg, setMsg] = useState({ type: "", text: "" });
  if (err) return <p className="error">{err}</p>;
  if (!d) return <p className="splash">جارٍ التحميل…</p>;

  const add = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    const { error } = await supabase.from("subjects").insert({ name: name.trim() });
    setMsg(error ? { type: "error", text: "تعذّر إضافة المادة" } : { type: "ok", text: "تمت إضافة المادة" });
    setName(""); reload();
  };
  const remove = async (s) => {
    const { error } = await supabase.from("subjects").delete().eq("id", s.id);
    setMsg(error
      ? { type: "error", text: `تعذّر حذف ${s.name}. غالبًا توجد درجات أو مهام مرتبطة بها.` }
      : { type: "ok", text: "تم حذف المادة" });
    reload();
  };

  return (
    <>
      <h1 className="title">المواد</h1>
      {msg.text && <p className={msg.type === "error" ? "error" : "ok"} role="status">{msg.text}</p>}
      <form className="card add" onSubmit={add}>
        <input placeholder="اسم المادة الجديدة" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="btn">إضافة</button>
      </form>
      <section className="card">
        <h3>المواد الحالية</h3>
        {d.subjects.length === 0 && <p className="empty">لا توجد مواد بعد.</p>}
        <ul className="glist">
          {d.subjects.map((s) => (
            <li key={s.id}>
              <span>{s.name}<small>{d.grades.filter((g) => g.subject_id === s.id).length} درجة</small></span>
              <button className="icon-btn" onClick={() => remove(s)} aria-label={`حذف ${s.name}`}>✕</button>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}