import { NavLink, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext.jsx";

const menuItems = [
  { to: "/", label: "Beranda" },
  { to: "/cemeteries", label: "Daftar TPU" },
  { to: "/booking", label: "Booking" },
  { to: "/tracking", label: "Tracking" },
  { to: "/history", label: "Riwayat" },
  { to: "/admin", label: "Admin" }
];

function Layout() {
  const { auth, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-mark">
          <div className="brand-icon">M</div>
          <div>
            <h1>MemorialCare</h1>
            <p>Booking Lahan Makam & Pelayanan Pemakaman</p>
          </div>
        </div>

        <nav className="nav-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="auth-actions">
          {auth ? (
            <>
              <span className="auth-chip">{auth.user.full_name}</span>
              <button className="ghost-button" onClick={logout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="ghost-button">
                Login
              </NavLink>
              <NavLink to="/register" className="primary-button">
                Daftar
              </NavLink>
            </>
          )}
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;

