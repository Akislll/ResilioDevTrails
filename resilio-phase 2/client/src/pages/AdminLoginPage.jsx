import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../state/AuthContext";
import { Card, GoldButton } from "../components/ui";

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "admin@resilio.app", password: "Admin@123" });
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    try {
      await login(form);
      navigate("/admin/overview");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="auth-shell">
      <Card className="mx-auto max-w-md p-8">
        <h1 className="font-display text-5xl text-gold">Admin Access</h1>
        <p className="mt-2 text-white/70">Command center sign-in for operational monitoring.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input className="field" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Admin email" />
          <input className="field" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Password" />
          {error && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">{error}</div>}
          <GoldButton className="w-full">Enter Command Center</GoldButton>
        </form>
      </Card>
    </div>
  );
}
