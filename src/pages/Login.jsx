import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../lib/utils";

const MESSAGES = {
  "Invalid login credentials": "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  "Email not confirmed": "لم يتم تأكيد البريد بعد. افتح رسالة التأكيد في بريدك",
};

export default function Login() {
  const { signIn, user, profile } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (user && profile) return <Navigate to={homeFor(profile.role)} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    const { error } = await signIn(f.email, f.password);
    setBusy(false);
    if (error) setErr(MESSAGES[error.message] || `تعذّر تسجيل الدخول: ${error.message}`);
    else nav("/student");
  };

  return (
    <div className="auth">
      <form className="card form enter" onSubmit={submit}>
        <Link to="/" className="brand dark">أثَـر</Link>
        <h2>تسجيل الدخول</h2>
        <label>البريد الإلكتروني
          <input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </label>
        <label>كلمة المرور
          <input type="password" required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </label>
        {err && <p className="error" role="alert">{err}</p>}
        <button className="btn" disabled={busy}>{busy ? "جارٍ الدخول…" : "دخول"}</button>
        <p className="muted">ليس لديك حساب؟ <Link to="/register">أنشئ حسابًا</Link></p>
      </form>
    </div>
  );
}