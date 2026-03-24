import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const navItems = [
  { label: "Dashboard", to: "/dashboard" },
  { label: "Customers", to: "/customers" },
  { label: "Tickets", to: "/tickets" },
  { label: "Knowledge", to: "/articles" },
];

export function AppLayout() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const onLogout = () => {
    clearAuth();
    navigate("/login", { replace: true });
  };

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">OpsPilot</div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {item.label}
            </NavLink>
          ))}
          {user?.role === "ADMIN" && (
            <NavLink
              to="/admin/users"
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              Admin Users
            </NavLink>
          )}
        </nav>
        <div className="topbar-user">
          <span>
            {user?.firstName} {user?.lastName} ({user?.role ?? "AGENT"})
          </span>
          <button type="button" className="button secondary" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
