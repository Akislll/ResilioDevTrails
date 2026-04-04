import { useEffect, useState } from "react";
import api from "../api";
import { Card, GoldButton, PageHeader } from "../components/ui";

export default function ClaimsPage() {
  const [data, setData] = useState({ claims: [], payouts: [] });
  const [zone, setZone] = useState("Koramangala");

  async function load() {
    const { data } = await api.get("/claims/mine");
    setData(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function detectNow() {
    await api.post("/claims/auto-detect", { zone });
    await load();
  }

  return (
    <>
      <PageHeader
        title="Claims Management"
        subtitle="Auto-detected disruptions and payout settlement history."
        right={
          <div className="flex flex-wrap gap-3">
            <select className="field min-w-44" value={zone} onChange={(e) => setZone(e.target.value)}>
              {["Koramangala", "Indiranagar", "Whitefield", "HSR Layout", "MG Road", "Jayanagar"].map((z) => <option key={z}>{z}</option>)}
            </select>
            <GoldButton onClick={detectNow}>Run Trigger Check</GoldButton>
          </div>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Claims</h2>
          <div className="mt-4 space-y-3">
            {data.claims.length === 0 && <div className="text-white/60">No claims available.</div>}
            {data.claims.map((claim) => (
              <div key={claim._id} className="rounded-2xl border border-gold/20 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div className="capitalize">{claim.triggerType.replace("-", " ")}</div>
                  <div className="rounded-full bg-emerald-500/15 px-3 py-1 text-sm text-emerald-300">{claim.status}</div>
                </div>
                <div className="mt-2 text-sm text-white/60">{claim.zone} · {new Date(claim.createdAt).toLocaleString()}</div>
                <div className="mt-2 text-sm text-white/70">{claim.explanation}</div>
                <div className="mt-3 text-2xl text-gold">₹{claim.payoutAmount}</div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Payout Ledger</h2>
          <div className="mt-4 space-y-3">
            {data.payouts.length === 0 && <div className="text-white/60">No payouts yet.</div>}
            {data.payouts.map((payout) => (
              <div key={payout._id} className="rounded-2xl border border-gold/20 bg-white/5 p-4">
                <div className="flex items-center justify-between">
                  <div>Payout #{payout._id.slice(-6)}</div>
                  <div className="rounded-full bg-gold/10 px-3 py-1 text-sm text-gold">{payout.status}</div>
                </div>
                <div className="mt-3 text-2xl text-emerald-400">₹{payout.amount}</div>
                <div className="mt-1 text-sm text-white/60">
                  {payout.creditedAt ? `Credited: ${new Date(payout.creditedAt).toLocaleString()}` : `Created: ${new Date(payout.createdAt).toLocaleString()}`}
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
