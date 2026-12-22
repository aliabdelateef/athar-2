import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { supabase } from "../lib/supabase";

export default function Register() {
  const { signUp, refreshProfile } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "", teacher: false, code: "" });
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(""); setInfo("");

    // حساب المعلم يحتاج رمز دعوة يُتحقق منه في قاعدة البيانات قبل إنشاء الحساب
    if (f.teacher) {
      const { data: valid } = await supabase.rpc("check_invite", { invite: f.code.trim() });
      if (!valid) { setBusy(false); return setErr("رمز المعلم غير صحيح أو مستخدم من قبل"); }
    }

    const { data, error } = await signUp(f.email, f.password, f.name.trim());
    if (error) {
      setBusy(false);
      return setErr(error.message.includes("registered") ? "هذا البريد مسجّل من قبل" : `تعذّر إنشاء الحساب: ${error.message}`);
    }
    if (!data.session) {
      setBusy(false);
      return setInfo("تم إنشاء الحساب. افتح بريدك لتأكيده ثم سجّل الدخول.");
    }

    await supabase.from("profiles").upsert({ id: data.user.id, full_name: f.name.trim(), role: "student" });
    let target = "/student";
    if (f.teacher) {
      const { data: ok } = await supabase.rpc("claim_teacher", { invite: f.code.trim() });
      if (ok) target = "/teacher";
    }
    await refreshProfile();
    nav(target);
  };

  return (
    <div className="auth">
      <form className="card form enter" onSubmit={submit}>
        <Link to="/" className="brand dark">أثَـر</Link>
        <h2>إنشاء حساب</h2>
        <label>الاسم الكامل
          <input required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </label>
        <label>البريد الإلكتروني
          <input type="email" required value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        </label>
        <label>كلمة المرور (6 أحرف على الأقل)
          <input type="password" minLength={6} required value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        </label>
        <label className="check">
          <input type="checkbox" checked={f.teacher} onChange={(e) => setF({ ...f, teacher: e.target.checked })} />
          أنا معلم ولدي رمز دعوة
        </label>
        {f.teacher && (
          <label>رمز المعلم
            <input required value={f.code} onChange={(e) => setF({ ...f, code: e.target.value })} dir="ltr" />
          </label>
        )}
        {err && <p className="error" role="alert">{err}</p>}
        {info && <p className="ok" role="status">{info}</p>}
        <button className="btn" disabled={busy}>{busy ? "جارٍ الإنشاء…" : "إنشاء الحساب"}</button>
        <p className="muted">لديك حساب؟ <Link to="/login">سجّل الدخول</Link></p>
      </form>
    </div>
  );
}