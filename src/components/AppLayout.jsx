import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AppLayout({ links, label }) {
  const { profile, signOut } = useAuth();
  const { pathname } = useLocation();
  return (
    <div className="layout">
      <aside className="side">
        <Link to="/" className="brand">أثَـر</Link>
        <span className="role-tag">{label}</span>
        <nav className="sidenav">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className="navlink">
              <span aria-hidden="true">{l.icon}</span>{l.text}
            </NavLink>
          ))}
        </nav>
        <div className="side-foot">
          <div className="avatar">{profile?.full_name?.[0] ?? "؟"}</div>
          <b>{profile?.full_name}</b>
          <button className="btn ghost sm" onClick={signOut}>خروج</button>
        </div>
      </aside>
      <main className="content" key={pathname}><Outlet /></main>
    </div>
  );
}