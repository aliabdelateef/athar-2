import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";
import { avg } from "./utils";

// بيانات المعلم: كل الطلاب والمواد والدرجات والمهام
export function useStaffData() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  const reload = useCallback(async () => {
    const [p, s, g, t] = await Promise.all([
      supabase.from("profiles").select("id, full_name").eq("role", "student"),
      supabase.from("subjects").select("id, name").order("name"),
      supabase.from("grades").select("id, student_id, subject_id, assessment_name, score, created_at")
        .order("created_at", { ascending: false }),
      supabase.from("tasks").select("id, student_id, title, is_completed, due_date"),
    ]);
    if (p.error || s.error || g.error || t.error) {
      return setErr("تعذّر تحميل البيانات. شغّل ملف SQL الخاص بصلاحيات المعلم في Supabase.");
    }
    setErr("");
    setD({ students: p.data, subjects: s.data, grades: g.data, tasks: t.data });
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { reload(); }, [reload]);
  return { d, err, reload };
}

export function studentRows(d) {
  return d.students.map((s) => {
    const gs = d.grades.filter((x) => x.student_id === s.id);
    const tk = d.tasks.filter((x) => x.student_id === s.id);
    return {
      ...s,
      name: s.full_name || "طالب",
      avg: avg(gs.map((x) => x.score)),
      n: gs.length,
      done: tk.filter((x) => x.is_completed).length,
      total: tk.length,
    };
  });
}