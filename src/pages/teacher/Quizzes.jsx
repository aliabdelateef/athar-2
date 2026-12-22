
import { useCallback, useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

const blank = () => ({
  question: "",
  options: ["", "", "", ""],
  correct: 0,
});

export default function Quizzes() {
  const [list, setList] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [stats, setStats] = useState({});
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    subject: "",
    publish: true,
  });

  const [qs, setQs] = useState([blank()]);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    setErr("");

    const [q, s, a] = await Promise.all([
      supabase
        .from("quizzes")
        .select("id, title, description, is_published, subject_id, subjects(name)")
        .order("created_at", { ascending: false }),

      supabase
        .from("subjects")
        .select("id, name")
        .order("name"),

      supabase
        .from("quiz_attempts")
        .select("quiz_id, score, total"),
    ]);

    if (q.error) {
      setErr("تعذر تحميل الاختبارات: " + q.error.message);
      return;
    }

    if (s.error) {
      setErr("تعذر تحميل المواد: " + s.error.message);
      return;
    }

    const st = {};

    (a.data || []).forEach((x) => {
      const current = st[x.quiz_id] || { n: 0, sum: 0 };

      st[x.quiz_id] = {
        n: current.n + 1,
        sum: current.sum +
          (x.total > 0 ? (x.score / x.total) * 100 : 0),
      };
    });

    setStats(st);
    setSubjects(s.data || []);
    setList(q.data || []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const setQ = (i, patch) => {
    setQs((previous) =>
      previous.map((q, k) =>
        k === i ? { ...q, ...patch } : q
      )
    );
  };

  const setOpt = (i, j, value) => {
    setQs((previous) =>
      previous.map((q, k) =>
        k === i
          ? {
              ...q,
              options: q.options.map((o, index) =>
                index === j ? value : o
              ),
            }
          : q
      )
    );
  };

  const save = async (e) => {
    e.preventDefault();

    if (saving) return;

    const invalid = qs.some(
      (q) =>
        !q.question.trim() ||
        q.options.some((o) => !o.trim())
    );

    if (invalid) {
      setMsg({
        type: "error",
        text: "من فضلك أكمل جميع الأسئلة والاختيارات.",
      });
      return;
    }

    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      // إنشاء الاختبار
      const { data: quiz, error: quizError } =
        await supabase
          .from("quizzes")
          .insert({
            title: form.title.trim(),
            description: form.description.trim(),
            subject_id: form.subject || null,
            is_published: form.publish,
          })
          .select("id")
          .single();

      if (quizError) throw quizError;

      // تجهيز الأسئلة حسب أعمدة قاعدة البيانات الفعلية
      const rows = qs.map((q) => ({
        quiz_id: quiz.id,
        question_text: q.question.trim(),
        question_type: "multiple_choice",
        options: q.options.map((o) => o.trim()),
        correct_answer: q.options[q.correct].trim(),
        points: 1,
      }));

      // حفظ الأسئلة
      const { error: questionsError } = await supabase
        .from("quiz_questions")
        .insert(rows);

      if (questionsError) {
        // حذف الاختبار إذا فشل حفظ أسئلته
        await supabase
          .from("quizzes")
          .delete()
          .eq("id", quiz.id);

        throw questionsError;
      }

      setMsg({
        type: "ok",
        text: "تم إنشاء الاختبار وحفظ جميع الأسئلة بنجاح.",
      });

      setForm({
        title: "",
        description: "",
        subject: "",
        publish: true,
      });

      setQs([blank()]);

      await load();
    } catch (error) {
      setMsg({
        type: "error",
        text: "حدث خطأ أثناء الحفظ: " + error.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (quiz) => {
    const { error } = await supabase
      .from("quizzes")
      .update({
        is_published: !quiz.is_published,
      })
      .eq("id", quiz.id);

    if (error) {
      setMsg({
        type: "error",
        text: "تعذر تغيير حالة الاختبار: " + error.message,
      });
      return;
    }

    setMsg({ type: "ok", text: "تم تحديث حالة الاختبار." });
    await load();
  };

  const remove = async (quiz) => {
    const confirmed = window.confirm(
      `هل أنت متأكد من حذف اختبار "${quiz.title}"؟`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("quizzes")
      .delete()
      .eq("id", quiz.id);

    if (error) {
      setMsg({
        type: "error",
        text: "تعذر حذف الاختبار: " + error.message,
      });
      return;
    }

    setMsg({ type: "ok", text: "تم حذف الاختبار." });
    await load();
  };

  if (err) return <p className="error">{err}</p>;

  if (!list) return <p className="splash">جارٍ التحميل...</p>;

  return (
    <>
      <h1 className="title">الاختبارات</h1>

      {msg.text && (
        <p
          className={msg.type === "error" ? "error" : "ok"}
          role="status"
        >
          {msg.text}
        </p>
      )}

      <form className="card form" onSubmit={save}>
        <h3>اختبار جديد</h3>

        <div className="add">
          <input
            required
            placeholder="عنوان الاختبار"
            value={form.title}
            onChange={(e) =>
              setForm({ ...form, title: e.target.value })
            }
          />

          <select
            value={form.subject}
            onChange={(e) =>
              setForm({ ...form, subject: e.target.value })
            }
            aria-label="المادة"
          >
            <option value="">بدون مادة</option>

            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <input
          placeholder="وصف قصير (اختياري)"
          value={form.description}
          onChange={(e) =>
            setForm({ ...form, description: e.target.value })
          }
        />

        {qs.map((q, i) => (
          <fieldset className="qbox" key={i}>
            <legend>سؤال {i + 1}</legend>

            <input
              required
              placeholder="نص السؤال"
              value={q.question}
              onChange={(e) =>
                setQ(i, { question: e.target.value })
              }
            />

            {q.options.map((o, j) => (
              <label className="optrow" key={j}>
                <input
                  type="radio"
                  name={`correct-${i}`}
                  checked={q.correct === j}
                  onChange={() => setQ(i, { correct: j })}
                  aria-label="الإجابة الصحيحة"
                />

                <input
                  required
                  placeholder={`الاختيار ${j + 1}`}
                  value={o}
                  onChange={(e) =>
                    setOpt(i, j, e.target.value)
                  }
                />
              </label>
            ))}

            <small>حدد الدائرة بجوار الإجابة الصحيحة.</small>

            {qs.length > 1 && (
              <button
                type="button"
                className="link"
                onClick={() =>
                  setQs((previous) =>
                    previous.filter((_, k) => k !== i)
                  )
                }
              >
                حذف السؤال
              </button>
            )}
          </fieldset>
        ))}

        <button
          type="button"
          className="btn ghost"
          onClick={() => setQs((previous) => [...previous, blank()])}
        >
          + إضافة سؤال
        </button>

        <label className="check">
          <input
            type="checkbox"
            checked={form.publish}
            onChange={(e) =>
              setForm({ ...form, publish: e.target.checked })
            }
          />
          نشر الاختبار للطلاب الآن
        </label>

        <button className="btn" disabled={saving}>
          {saving ? "جارٍ حفظ الاختبار..." : "حفظ الاختبار"}
        </button>
      </form>

      <section className="card">
        <h3>اختباراتي</h3>

        {list.length === 0 && (
          <p className="empty">لم تنشئ اختبارات بعد.</p>
        )}

        <ul className="glist">
          {list.map((quiz) => {
            const s = stats[quiz.id];

            return (
              <li key={quiz.id}>
                <span>
                  {quiz.title}

                  <small>
                    {quiz.subjects?.name || "عام"} ·{" "}
                    {s
                      ? `${s.n} محاولة، متوسط ${Math.round(
                          s.sum / s.n
                        )}%`
                      : "لا محاولات بعد"}
                  </small>
                </span>

                <span className="row">
                  <button
                    className={`tab ${quiz.is_published ? "on" : ""}`}
                    onClick={() => toggle(quiz)}
                  >
                    {quiz.is_published ? "منشور" : "مسودة"}
                  </button>

                  <button
                    className="icon-btn"
                    onClick={() => remove(quiz)}
                    aria-label="حذف الاختبار"
                  >
                    ✕
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
