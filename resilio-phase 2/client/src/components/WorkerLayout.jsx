import { Home, BadgeIndianRupee, ShieldCheck, UserCircle2, LogOut } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

export default function WorkerLayout() {
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const items = [
    { to: "/worker/dashboard", label: "Home", icon: Home },
    { to: "/worker/claims", label: "Claims", icon: BadgeIndianRupee },
    { to: "/worker/policy", label: "Plan", icon: ShieldCheck },
    { to: "/worker/profile", label: "Profile", icon: UserCircle2 }
  ];

  return (
    <div className="min-h-screen bg-app">
      <header className="sticky top-0 z-20 border-b border-gold/20 bg-black/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <div>
            <div className="font-display text-3xl text-gold">RESILIO</div>
            <div className="text-xs uppercase tracking-[0.2em] text-gold/60">Protect Your Worker</div>
          </div>
          <div className="text-right">
            <div className="font-medium">{user?.name}</div>
            <div className="text-sm text-white/60">{user?.email}</div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 pb-28">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-gold/20 bg-black/80 backdrop-blur">
        <div className="mx-auto grid max-w-4xl grid-cols-5 gap-2 px-4 py-3">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 rounded-xl p-2 text-xs ${
                  isActive ? "bg-gold/15 text-gold" : "text-white/60 hover:bg-white/5"
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
          <button
            onClick={() => {
              logout();
              navigate("/");
            }}
            className="flex flex-col items-center gap-1 rounded-xl p-2 text-xs text-white/60 hover:bg-white/5"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </nav>
    </div>
  );
}
