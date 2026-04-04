import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../state/AuthContext";
import { Card, GoldButton, PageHeader } from "../components/ui";

const tiers = {
  Basic: { price: 20, cap: 800, points: ["Weather event coverage", "Basic AQI protection", "24/7 monitoring", "Weekly payouts"] },
  Standard: { price: 40, cap: 1800, points: ["All basic features", "Enhanced coverage limits", "Priority verification", "Instant payouts", "Multi-zone protection"] },
  Premium: { price: 80, cap: 3500, points: ["All standard features", "Maximum coverage", "Behavior bonuses", "Premium support", "Custom thresholds"] }
};

export default function PolicyPage() {
  const { policy, updatePolicy, user } = useAuth();
  const [selectedTier, setSelectedTier] = useState(policy?.tier || "Standard");
  const [quote, setQuote] = useState(policy?.aiBreakdown || null);

  useEffect(() => {
    setSelectedTier(policy?.tier || "Standard");
    setQuote(policy?.aiBreakdown || null);
  }, [policy]);

  async function requote() {
    const { data } = await api.post("/policies/quote", {
      tier: selectedTier,
      trustScore: user.trustScore,
      zones: user.zones,
      platforms: user.platforms
    });
    setQuote(data);
  }

  async function applyTier() {
    const { data } = await api.put("/policies/mine", {
      tier: selectedTier,
      weeklyPremium: quote?.weeklyPremium || tiers[selectedTier].price,
      coverageCap: quote?.coverageCap || tiers[selectedTier].cap,
      aiBreakdown: quote
    });
    updatePolicy(data);
  }

  return (
    <>
      <PageHeader title="Membership Tiers" subtitle="Insurance policy management and dynamic premium calculation." right={<GoldButton onClick={requote}>Recalculate Premium</GoldButton>} />
      <div className="space-y-4">
        {Object.entries(tiers).map(([tier, meta]) => (
          <Card key={tier} className={`p-6 ${selectedTier === tier ? "ring-1 ring-gold" : ""}`}>
            <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="font-display text-3xl text-gold">{tier}</div>
                <div className="mt-2 text-4xl">₹{selectedTier === tier && quote?.weeklyPremium ? quote.weeklyPremium : meta.price}<span className="text-base text-white/60"> / week</span></div>
                <div className="mt-3 inline-flex rounded-lg bg-gold/10 px-3 py-1 text-sm text-gold">Coverage Cap ₹{selectedTier === tier && quote?.coverageCap ? quote.coverageCap : meta.cap}</div>
              </div>
              <button onClick={() => setSelectedTier(tier)} className={`rounded-xl px-4 py-2 ${selectedTier === tier ? "bg-emerald-500/20 text-emerald-300" : "border border-gold/20 text-gold"}`}>
                {selectedTier === tier ? "Selected" : "Choose"}
              </button>
            </div>
            <ul className="mt-5 grid gap-2 text-white/80 md:grid-cols-2">
              {meta.points.map((p) => <li key={p}>• {p}</li>)}
            </ul>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_auto]">
        <div className="rounded-2xl border border-gold/20 bg-white/5 p-5 text-white/80">
          <div className="text-sm uppercase tracking-[0.2em] text-gold/70">AI Pricing Note</div>
          <p className="mt-2">{quote?.recommendation || "Run recalculation to view dynamic AI guidance."}</p>
        </div>
        <GoldButton onClick={applyTier}>Update Policy</GoldButton>
      </div>
    </>
  );
}
