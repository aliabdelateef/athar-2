import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../lib/utils";

const DOTS = [
  { s: 26, c: "#ee6f8f" }, { s: 38, c: "#6d5ef0" }, { s: 34, c: "#6d5ef0" },
  { s: 52, c: "#1fb5a3" }, { s: 46, c: "#6d5ef0" }, { s: 66, c: "#1fb5a3" }, { s: 76, c: "#1fb5a3" },
];

export default function Home() {
  const { user, profile } = useAuth();
  const dash = profile ? homeFor(profile.role) : "/login";
  return (
    <div className="page">
      <header className="topnav">
        <span className="brand">أثَـر</span>
        <nav className="who">
          {user ? (
            <Link className="btn" to={dash}>لوحتي</Link>
          ) : (
            <>
              <Link className="btn ghost" to="/login">دخول</Link>
              <Link className="btn" to="/register">إنشاء حساب</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div>
          <h1>تعرف أين تقف في كل مادة، ومن أين تبدأ اليوم.</h1>
          <p className="lead">
            أثَر منصة تجمع درجاتك ومهامك واختباراتك في مكان واحد، وتبني لك خطة مذاكرة
            من نقاط ضعفك. وللمعلم لوحة كاملة لمتابعة الطلاب وإدارة الدرجات والاختبارات.
          </p>
          <Link className="btn lg" to={user ? dash : "/register"}>{user ? "افتح لوحتي" : "ابدأ مجانًا"}</Link>
        </div>
        <div className="card sample" aria-hidden="true">
          <small>مسار درجاتك</small>
          <div className="trail-row">
            {DOTS.map((d, i) => (
              <span key={i} className="dot pop" style={{ width: d.s, height: d.s, background: d.c, "--i": i }} />
            ))}
          </div>
          <b>كل نقطة تقييم، وكل نقطة أكبر من التي قبلها.</b>
        </div>
      </section>

      <section className="features">
        <div className="card lift"><h3>للطالب</h3><p>مواد ومهام واختبارات وخطة أسبوعية وجلسات تركيز.</p></div>
        <div className="card lift"><h3>للمعلم</h3><p>درجات وطلاب واختبارات ومهام تعيّنها لكل طالب.</p></div>
        <div className="card lift"><h3>آمنة ومنظمة</h3><p>كل طالب يرى بياناته فقط، والصلاحيات تُدار من قاعدة البيانات.</p></div>
      </section>
    </div>
  );
}