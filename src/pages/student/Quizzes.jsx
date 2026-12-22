
import { useCallback, useEffect, useState } from "react";
import Confetti from "../../components/Confetti";
import { useAuth } from "../../context/AuthContext";
import { supabase } from "../../lib/supabase";

// تحويل الإجابة الصحيحة إلى رقم الاختيار
function getCorrectIndex(question) {
  const answer = String(question.correct_answer ?? "").trim();

  // لو الإجابة مخزنة كرقم الاختيار
  if (/^\d+$/.test(answer)) {
    const index = Number(answer);
    if (index >= 0 && index < question.options.length) {
      return index;
    }
  }

  // لو الإجابة مخزنة كنص الاختيار نفسه
  return question.options.findIndex(
    (option) => String(option).trim() === answer
  );
}

function Runner({ quiz, user, onExit }) {
  const [qs, setQs] = useState(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadQuestions() {
      const { data, error } = await supabase
        .from("quiz_questions")
        .select("id, question_text, options, correct_answer, points")
        .eq("quiz_id", quiz.id)
        .order("created_at", { ascending: true });

      if (error) {
        setError("تعذّر تحميل أسئلة الاختبار: " + error.message);
        setQs([]);
        return;
      }

      const questions = (data || []).map((q) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : [],
        points: Number(q.points) || 1,
      }));

      setQs(questions);
    }

    loadQuestions();
  }, [quiz.id]);

  if (error) {
    return (
      <div className="card">
        <p className="error">{error}</p>
        <button className="btn" onClick={onExit}>رجوع</button>
      </div>
    );
  }

  if (!qs) return <p className="splash">جارٍ تحميل الأسئلة…</p>;

  if (qs.length === 0) {
    return (
      <div className="card">
        <p className="empty">لا توجد أسئلة في هذا الاختبار بعد.</p>
        <button className="btn" onClick={onExit}>رجوع</button>
      </div>
    );
  }

  const totalPoints = qs.reduce((sum, q) => sum + q.points, 0);

  if (result) {
    const pct = totalPoints
      ? Math.round((result.score / totalPoints) * 100)
      : 0;

    return (
      <div className="card center enter">
        {pct >= 80 && <Confetti />}

        <h2>
          {pct >= 80
            ? "ممتاز!"
            : pct >= 50
              ? "جيد، يمكنك التحسن"
              : "راجع الدرس وحاول مجددًا"}
        </h2>

        <b className="big">{result.score} / {totalPoints}</b>

        <ul className="review">
          {qs.map((q, k) => {
            const correctIndex = getCorrectIndex(q);
            const isCorrect = ans[k] === correctIndex;

            return (
              <li key={q.id} className={isCorrect ? "right" : "wrong"}>
                <b>{q.question_text}</b>
                <small>
                  إجابتك: {q.options[ans[k]] ?? "—"}
                  {!isCorrect &&
                    ` · الصحيحة: ${q.options[correctIndex] ?? q.correct_answer}`}
                </small>
              </li>
            );
          })}
        </ul>

        <button className="btn" onClick={onExit}>
          العودة للاختبارات
        </button>
      </div>
    );
  }

  const q = qs[i];
  const last = i === qs.length - 1;

  const next = async () => {
    if (!last) {
      setI(i + 1);
      return;
    }

    setSaving(true);

    const score = qs.reduce((sum, question, k) => {
      return sum +
        (ans[k] === getCorrectIndex(question) ? question.points : 0);
    }, 0);

    const { error } = await supabase
      .from("quiz_attempts")
      .insert({
        quiz_id: quiz.id,
        student_id: user.id,
        score,
        total: totalPoints,
      });

    setSaving(false);

    if (error) {
      setError("تعذّر حفظ نتيجة الاختبار: " + error.message);
      return;
    }

    setResult({ score });
  };

  return (
    <div className="card enter" key={q.id}>
      <div className="row between">
        <small>سؤال {i + 1} من {qs.length}</small>
        <button className="link" onClick={onExit}>خروج</button>
      </div>

      <div className="bar">
        <i style={{ width: `${((i + 1) / qs.length) * 100}%` }} />
      </div>

      <h2 className="qtext">{q.question_text}</h2>

      <div className="opts">
        {q.options.map((option, k) => (
          <button
            key={k}
            className={`opt ${ans[i] === k ? "on" : ""}`}
            onClick={() => {
              const updated = [...ans];
              updated[i] = k;
              setAns(updated);
            }}
          >
            {option}
          </button>
        ))}
      </div>

      <button
        className="btn"
        disabled={ans[i] === undefined || saving}
        onClick={next}
      >
        {saving
          ? "جارٍ حفظ النتيجة..."
          : last
            ? "إنهاء الاختبار"
            : "التالي"}
      </button>
    </div>
  );
}

export default function Quizzes() {
  const { user } = useAuth();

  const [list, setList] = useState(null);
  const [best, setBest] = useState({});
  const [err, setErr] = useState("");
  const [active, setActive] = useState(null);

  const load = useCallback(async () => {
    const [q, a] = await Promise.all([
      supabase
        .from("quizzes")
        .select("id, title, description, subjects(name)")
        .eq("is_published", true)
        .order("created_at", { ascending: false }),

      supabase
        .from("quiz_attempts")
        .select("quiz_id, score, total")
        .eq("student_id", user.id),
    ]);

    if (q.error) {
      setErr("تعذّر تحميل الاختبارات: " + q.error.message);
      return;
    }

    if (a.error) {
      setErr("تعذّر تحميل نتائج الاختبارات: " + a.error.message);
      return;
    }

    const b = {};

    (a.data || []).forEach((x) => {
      const percentage = x.total
        ? Math.round((x.score / x.total) * 100)
        : 0;

      b[x.quiz_id] = Math.max(b[x.quiz_id] ?? 0, percentage);
    });

    setBest(b);
    setList(q.data || []);
    setErr("");
  }, [user.id]);

  useEffect(() => {
    load();
  }, [load]);

  if (err) return <p className="error">{err}</p>;

  if (!list) return <p className="splash">جارٍ التحميل…</p>;

  if (active) {
    return (
      <Runner
        quiz={active}
        user={user}
        onExit={() => {
          setActive(null);
          load();
        }}
      />
    );
  }

  return (
    <>
      <h1 className="title">الاختبارات</h1>

      {list.length === 0 && (
        <p className="card empty">
          لا توجد اختبارات منشورة الآن. سيضيفها معلمك قريبًا.
        </p>
      )}

      <div className="two">
        {list.map((q) => (
          <section className="card lift" key={q.id}>
            <h3>{q.title}</h3>

            <p className="muted">
              {q.description || "اختبار قصير"}
              {q.subjects?.name ? ` · ${q.subjects.name}` : ""}
            </p>

            {best[q.id] !== undefined && (
              <span className="pill" style={{ background: "#1fb5a3" }}>
                أفضل نتيجة {best[q.id]}%
              </span>
            )}

            <button className="btn" onClick={() => setActive(q)}>
              {best[q.id] !== undefined ? "حاول مرة أخرى" : "ابدأ الاختبار"}
            </button>
          </section>
        ))}
      </div>
    </>
  );
}
