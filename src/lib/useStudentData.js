import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { supabase } from "./supabase";
import { avg } from "./utils";

// بيانات الطالب الحالي: المواد والدرجات والمهام ومحاولات الاختبارات
export function useStudentData() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [err, setErr] = useState("");

  const reload = useCallback(async () => {
    const [s, g, t, a] = await Promise.all([
      supabase.from("subjects").select("id, name").order("name"),
      supabase.from("grades").select("id, subject_id, assessment_name, score, created_at")
        .eq("student_id", user.id).order("created_at"),
      supabase.from("tasks").select("id, title, due_date, is_completed, subject_id, subjects(name)")
        .eq("student_id", user.id).order("created_at"),
      supabase.from("quiz_attempts").select("id, quiz_id, score, total").eq("student_id", user.id),
    ]);
    if (s.error || g.error || t.error) return setErr("تعذّر تحميل بياناتك. حدّث الصفحة وحاول مرة أخرى.");
    setErr("");
    setD({ subjects: s.data, grades: g.data, tasks: t.data, attempts: a.data || [] });
  }, [user.id]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { reload(); }, [reload]);
  return { d, setD, err, reload };
}

export function summarize(d) {
  const bySubject = d.subjects
    .map((s) => {
      const gs = d.grades.filter((g) => g.subject_id === s.id);
      return { ...s, score: avg(gs.map((g) => g.score)), n: gs.length };
    })
    .filter((s) => s.n);
  const overall = avg(d.grades.map((g) => g.score));
  const weakest = [...bySubject].sort((a, b) => a.score - b.score)[0];
  const done = d.tasks.filter((t) => t.is_completed).length;
  const xp = done * 60 + d.grades.length * 20 + d.attempts.length * 30;
  return { bySubject, overall, weakest, done, xp };
}