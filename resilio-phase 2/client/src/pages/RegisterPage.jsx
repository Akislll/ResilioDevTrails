import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import { useAuth } from "../state/AuthContext";
import { Card, DarkButton, GoldButton, PageHeader } from "../components/ui";

const zones = ["Koramangala", "Indiranagar", "Whitefield", "HSR Layout", "MG Road", "Jayanagar"];
const platforms = ["Zomato", "Swiggy", "Uber Eats", "Dunzo"];
const tiers = ["Basic", "Standard", "Premium"];

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = useState(1);
  const [quote, setQuote] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    password: "Password@123",
    trustScore: 88,
    zones: ["Koramangala"],
    platforms: ["Zomato"],
    tier: "Standard"
  });

  const otp = useMemo(() => "248913", []);

  async function fetchQuote() {
    try {
      const { data } = await api.post("/policies/quote", form);
      setQuote(data);
    } catch {
      setQuote(null);
    }
  }

  async function submit() {
    await register(form);
    navigate("/worker/dashboard");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <PageHeader title="Member Initiation" subtitle={`Step ${step} of 3`} />
      <div className="mb-8 grid grid-cols-3 gap-2">
        {[1, 2, 3].map((n) => <div key={n} className={`h-1 rounded-full ${n <= step ? "bg-gold" : "bg-gold/20"}`} />)}
      </div>

      {step === 1 && (
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Personal Credentials</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <input className="field" placeholder="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <input className="field" placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input className="field md:col-span-2" placeholder="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input className="field md:col-span-2" type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <div className="mt-6 rounded-2xl border border-gold/20 bg-black/40 p-4">
            <div className="text-sm text-gold/70">Gold OTP verification</div>
            <div className="mt-3 flex gap-2">
              {otp.split("").map((d, i) => <div key={i} className="grid h-12 w-12 place-items-center rounded-xl border border-gold/30 bg-white/5 text-gold">{d}</div>)}
            </div>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Platform Affiliation</h2>
          <p className="mt-2 text-white/70">Select worker platforms and protection tier.</p>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {platforms.map((platform) => {
              const active = form.platforms.includes(platform);
              return (
                <button
                  key={platform}
                  onClick={() =>
                    setForm({
                      ...form,
                      platforms: active ? form.platforms.filter((x) => x !== platform) : [...form.platforms, platform]
                    })
                  }
                  className={`rounded-2xl border p-5 text-left ${active ? "border-gold bg-gold/10" : "border-gold/20 bg-white/5"}`}
                >
                  <div className="font-medium">{platform}</div>
                  <div className="mt-1 text-sm text-white/60">{active ? "Selected" : "Tap to include platform exposure"}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {tiers.map((tier) => (
              <button
                key={tier}
                onClick={() => setForm({ ...form, tier })}
                className={`rounded-2xl border p-4 ${form.tier === tier ? "border-gold bg-gold/10" : "border-gold/20 bg-white/5"}`}
              >
                <div className="font-display text-2xl text-gold">{tier}</div>
              </button>
            ))}
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Geo-Zone Initialization</h2>
          <p className="mt-2 text-white/70">Pin primary earning zones and see AI-based premium guidance.</p>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {zones.map((zone) => {
              const active = form.zones.includes(zone);
              return (
                <button
                  key={zone}
                  onClick={() =>
                    setForm({
                      ...form,
                      zones: active ? form.zones.filter((x) => x !== zone) : [...form.zones, zone]
                    })
                  }
                  className={`rounded-2xl border p-4 text-left ${active ? "border-gold bg-gold/10" : "border-gold/20 bg-white/5"}`}
                >
                  <div className="font-medium">{zone}</div>
                  <div className="mt-1 text-sm text-white/60">{active ? "Pinned" : "Add geo-zone"}</div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex gap-3">
            <DarkButton type="button" onClick={fetchQuote}>Recalculate Premium</DarkButton>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Trust Score</div>
              <input
                type="range"
                min="60"
                max="99"
                value={form.trustScore}
                onChange={(e) => setForm({ ...form, trustScore: Number(e.target.value) })}
                className="mt-3 w-full"
              />
              <div className="mt-2 text-2xl">{form.trustScore}</div>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">AI Weekly Premium</div>
              <div className="mt-3 text-3xl text-emerald-400">₹{quote?.weeklyPremium ?? "—"}</div>
              <div className="mt-1 text-sm text-white/60">Dynamic pricing based on zone risk and trust score</div>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Coverage Cap</div>
              <div className="mt-3 text-3xl text-gold">₹{quote?.coverageCap ?? "—"}</div>
              <div className="mt-1 text-sm text-white/60">{quote?.recommendation || "Fetch a quote to view AI reasoning"}</div>
            </div>
          </div>
        </Card>
      )}

      <div className="mt-8 flex gap-4">
        {step > 1 && <DarkButton onClick={() => setStep(step - 1)}>Previous</DarkButton>}
        {step < 3 ? <GoldButton onClick={() => setStep(step + 1)}>Continue</GoldButton> : <GoldButton onClick={submit}>Complete Initiation</GoldButton>}
      </div>
    </div>
  );
}
