import { useEffect, useState } from "react";
import { AlertTriangle, CloudRain, ShieldAlert, Thermometer, Wind } from "lucide-react";
import api from "../api";
import { Card, GoldButton, PageHeader, StatCard } from "../components/ui";

const triggerIcons = {
  "heavy-rain": CloudRain,
  heatwave: Thermometer,
  "air-quality": Wind,
  waterlogging: AlertTriangle,
  "social-curfew": ShieldAlert
};

export default function WorkerDashboardPage() {
  const [data, setData] = useState(null);
  const [detecting, setDetecting] = useState(false);

  async function load() {
    const res = await api.get("/worker/dashboard");
    setData(res.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function autoDetect() {
    setDetecting(true);
    try {
      await api.post("/claims/auto-detect", { zone: data?.user?.zones?.[0] });
      await load();
    } finally {
      setDetecting(false);
    }
  }

  if (!data) return <div className="text-gold">Loading dashboard...</div>;

  const active = data.triggers.active || [];
  const highest = data.triggers.highest;

  return (
    <>
      <PageHeader
        title="Command Center"
        subtitle="Live worker-side view of triggers, policy health, and payout automation."
        right={<GoldButton onClick={autoDetect}>{detecting ? "Detecting..." : "Run Auto-Claim Check"}</GoldButton>}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Trust Score" value={data.user.trustScore} helper="Behavior-linked pricing" tone="green" />
        <StatCard label="Weekly Premium" value={`₹${data.policy.weeklyPremium}`} helper={`${data.policy.tier} tier`} />
        <StatCard label="Coverage Cap" value={`₹${data.policy.coverageCap}`} helper="Dynamic by AI recommendation" />
        <StatCard label="Events Covered" value={data.user.eventsCovered} helper={`Protection days: ${data.user.protectionDays}`} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <Card className="p-6">
          <div className="text-center">
            <div className={`mx-auto grid h-28 w-28 place-items-center rounded-full border ${highest ? "border-emerald-400 shadow-[0_0_40px_rgba(16,185,129,0.25)]" : "border-gold/30"} bg-white/5`}>
              <div className="font-display text-3xl text-gold">{highest ? "LIVE" : "SAFE"}</div>
            </div>
            <h2 className="mt-5 font-display text-4xl text-gold">{highest ? "Protected During Disruption" : "All Systems Operational"}</h2>
            <p className="mt-2 text-white/70">
              {highest
                ? `Auto-verification available for ${highest.type.replace("-", " ")} in ${data.triggers.signal.zone}.`
                : "No disruption triggers are active in your primary zone."}
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-4">
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Rainfall</div>
              <div className="mt-2 text-3xl">{data.triggers.signal.rainfallMmHr}</div>
              <div className="text-sm text-white/60">mm/hr</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Air Quality</div>
              <div className="mt-2 text-3xl">{data.triggers.signal.aqi}</div>
              <div className="text-sm text-white/60">AQI</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Temperature</div>
              <div className="mt-2 text-3xl">{data.triggers.signal.temperatureC}°C</div>
              <div className="text-sm text-white/60">hyper-local reading</div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Social Curfew Risk</div>
              <div className="mt-2 text-3xl">{data.triggers.signal.socialCurfewRisk}</div>
              <div className="text-sm text-white/60">civic disruption score</div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-3xl text-gold">Automated Triggers</h3>
          <div className="mt-4 space-y-3">
            {data.triggers.signal.triggers.map((trigger) => {
              const Icon = triggerIcons[trigger.type] || AlertTriangle;
              return (
                <div key={trigger.type} className={`rounded-2xl border p-4 ${trigger.active ? "border-emerald-500/40 bg-emerald-500/10" : "border-gold/20 bg-white/5"}`}>
                  <div className="flex items-center gap-3">
                    <Icon size={18} className={trigger.active ? "text-emerald-300" : "text-gold"} />
                    <div className="font-medium capitalize">{trigger.type.replace("-", " ")}</div>
                    <div className="ml-auto text-sm">{trigger.active ? "Active" : "Normal"}</div>
                  </div>
                  <div className="mt-2 text-sm text-white/60">Severity: {trigger.severity}</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h3 className="font-display text-3xl text-gold">Recent Claims</h3>
          <div className="mt-4 space-y-3">
            {data.claims.length === 0 && <div className="text-white/60">No claims yet.</div>}
            {data.claims.map((claim) => (
              <div key={claim._id} className="rounded-2xl border border-gold/20 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="capitalize">{claim.triggerType.replace("-", " ")}</div>
                  <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">{claim.status}</div>
                </div>
                <div className="mt-2 text-sm text-white/60">{claim.zone} · Severity {claim.severity}</div>
                <div className="mt-2 text-xl text-gold">₹{claim.payoutAmount}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="font-display text-3xl text-gold">Zero-Touch Payout UX</h3>
          <ol className="mt-4 space-y-4 text-white/80">
            <li>1. Detect disruption from corroborated signals.</li>
            <li>2. Verify zone + policy automatically.</li>
            <li>3. Calculate payout from premium plan and severity.</li>
            <li>4. Credit payout without manual claim filing.</li>
          </ol>
          <div className="mt-6 rounded-2xl border border-gold/20 bg-gold/10 p-4 text-gold">
            Best UX recommendation: keep the worker out of paperwork. Show event proof, payout estimate, and payout status, not forms.
          </div>
        </Card>
      </div>
    </>
  );
}