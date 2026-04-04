import { Activity, LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const items = [
    { to: "/admin/overview", label: "Global Risk", icon: Activity }
  ];

  return (
    <div className="min-h-screen bg-app md:grid md:grid-cols-[280px_1fr]">
      <aside className="hidden border-r border-gold/20 bg-black/70 p-5 md:block">
        <div className="mb-10">
          <div className="font-display text-3xl text-gold">RESILIO</div>
          <div className="text-sm text-gold/70">Admin Dashboard</div>
        </div>

        <div className="space-y-2">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 ${
                  isActive ? "bg-gold/15 text-gold" : "text-white/70 hover:bg-white/5"
                }`
              }
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>

        <div className="mt-16 rounded-2xl border border-gold/20 bg-white/5 p-4">
          <div className="text-sm text-white/60">Signed in as</div>
          <div className="mt-1 font-medium">{user?.name}</div>
          <div className="text-sm text-white/60">{user?.email}</div>
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gold/30 px-4 py-2 text-gold hover:bg-gold/10"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <main className="px-4 py-6 md:px-8">
        <Outlet />
      </main>
    </div>
  );
}