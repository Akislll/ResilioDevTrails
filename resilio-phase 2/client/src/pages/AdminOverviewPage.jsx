import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import api from "../api";
import { Card, PageHeader, StatCard } from "../components/ui";

export default function AdminOverviewPage() {
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get("/admin/overview").then((res) => setData(res.data));
  }, []);

  if (!data) return <div className="text-gold">Loading admin overview...</div>;

  const financeSeries = [
    { month: "Jan", premium: 480000, payouts: 320000 },
    { month: "Feb", premium: 520000, payouts: 380000 },
    { month: "Mar", premium: 660000, payouts: 420000 },
    { month: "Apr", premium: 710000, payouts: 480000 },
    { month: "May", premium: 680000, payouts: 520000 },
    { month: "Jun", premium: 790000, payouts: 440000 }
  ];

  const payoutCategory = [
    { category: "Rainfall", value: 275000 },
    { category: "Heatwave", value: 165000 },
    { category: "Air Quality", value: 142000 },
    { category: "Other", value: 58000 }
  ];

  return (
    <div id="admin-overview-page" className="space-y-6">
      <PageHeader
        title="Global Risk Overview"
        subtitle="Real-time parametric monitoring across all zones."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Active Members"
          value={data.cards.activeMembers}
          helper="Worker accounts onboarded"
        />
        <StatCard
          label="Active Events"
          value={data.cards.activeEvents}
          helper="Open or processing disruptions"
          tone="red"
        />
        <StatCard
          label="Pool Balance"
          value={`₹${Intl.NumberFormat("en-IN").format(data.cards.poolBalance)}`}
          helper="Reserve health"
          tone="green"
        />
        <StatCard
          label="Pending Payouts"
          value={`₹${Intl.NumberFormat("en-IN").format(data.cards.pendingPayouts)}`}
          helper="Settlement queue"
        />
      </div>

      <section
        id="control"
        className="scroll-mt-24 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]"
      >
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Liquidity Fountain</h2>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={financeSeries}>
                <defs>
                  <linearGradient id="premium" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#50C878" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#50C878" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="payout" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="#d4af37" />
                <YAxis stroke="#d4af37" />
                <Tooltip />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="premium"
                  stroke="#50C878"
                  fillOpacity={1}
                  fill="url(#premium)"
                />
                <Area
                  type="monotone"
                  dataKey="payouts"
                  stroke="#D4AF37"
                  fillOpacity={1}
                  fill="url(#payout)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Reserve Health</h2>
          <div className="mt-10 text-center">
            <div className="mx-auto grid h-40 w-40 place-items-center rounded-full border border-gold/30 bg-emerald-500/10 shadow-[0_0_50px_rgba(16,185,129,0.12)]">
              <div>
                <div className="text-5xl font-semibold text-emerald-400">73%</div>
                <div className="mt-2 text-sm text-white/60">Reserve capacity</div>
              </div>
            </div>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Net Margin</div>
              <div className="mt-2 text-3xl text-emerald-400">
                {data.finance.netMargin}%
              </div>
            </div>
            <div className="rounded-2xl border border-gold/20 bg-white/5 p-4">
              <div className="text-sm text-gold/70">Avg Trust</div>
              <div className="mt-2 text-3xl">{data.cards.avgTrustScore}</div>
            </div>
          </div>
        </Card>
      </section>

      <section>
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Macro-Risk Heatmap</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {data.zoneRisk.map((zone) => (
              <div
                key={zone.zone}
                className={`rounded-2xl border p-4 ${
                  zone.level === "high"
                    ? "border-red-500/50 bg-red-500/10"
                    : zone.level === "medium"
                    ? "border-gold/50 bg-gold/10"
                    : "border-emerald-500/50 bg-emerald-500/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="font-medium">{zone.zone}</div>
                  <div className="rounded-full bg-black/30 px-3 py-1 text-xs uppercase tracking-[0.15em]">
                    {zone.level}
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <div className="text-white/50">Events</div>
                    <div className="mt-1 text-2xl">{zone.activeEvents}</div>
                  </div>
                  <div>
                    <div className="text-white/50">Severity</div>
                    <div className="mt-1 text-2xl">{zone.severity || "—"}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section
        id="fraud"
        className="scroll-mt-24 grid gap-6 xl:grid-cols-[1.05fr_0.95fr]"
      >
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Fraud Detection Suite</h2>
          <div className="mt-4 space-y-3">
            {[
              {
                name: "Amit Sharma",
                issue: "High GPS variance during event",
                trust: 62,
                drift: "8.4km"
              },
              {
                name: "Priya Patel",
                issue: "Inconsistent activity pattern",
                trust: 58,
                drift: "12.1km"
              },
              {
                name: "Ravi Kumar",
                issue: "Multiple zone discrepancies",
                trust: 71,
                drift: "6.7km"
              }
            ].map((u) => (
              <div
                key={u.name}
                className="rounded-2xl border border-gold/20 bg-white/5 p-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="font-medium">{u.name}</div>
                    <div className="mt-1 text-sm text-white/60">{u.issue}</div>
                    <div className="mt-3 text-sm text-white/70">
                      GPS drift: {u.drift}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gold/70">Trust Score</div>
                    <div className="text-3xl text-red-400">{u.trust}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Payout by Category</h2>
          <div className="mt-4 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={payoutCategory}>
                <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="category" stroke="#d4af37" />
                <YAxis stroke="#d4af37" />
                <Tooltip />
                <Bar dataKey="value" fill="#D4AF37" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </section>

      <section id="members" className="scroll-mt-24">
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Member Registry</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-gold/80">
                <tr className="border-b border-gold/20">
                  <th className="py-3 pr-4">Member Name</th>
                  <th className="py-3 pr-4">Platform</th>
                  <th className="py-3 pr-4">Trust Score</th>
                  <th className="py-3 pr-4">Member Since</th>
                </tr>
              </thead>
              <tbody>
                {data.members.map((member) => (
                  <tr key={member.id} className="border-b border-white/5">
                    <td className="py-3 pr-4">{member.name}</td>
                    <td className="py-3 pr-4">
                      {member.platforms?.join(", ") || "—"}
                    </td>
                    <td className="py-3 pr-4">{member.trustScore}</td>
                    <td className="py-3 pr-4">
                      {new Date(member.memberSince).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>

      <section id="finance" className="scroll-mt-24">
        <Card className="p-6">
          <h2 className="font-display text-3xl text-gold">Financial Audit</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <StatCard
              label="Weekly Premium Revenue"
              value={`₹${Intl.NumberFormat("en-IN").format(
                data.finance.weeklyPremiumRevenue
              )}`}
              tone="green"
            />
            <StatCard
              label="Weekly Payout Volume"
              value={`₹${Intl.NumberFormat("en-IN").format(
                data.finance.payoutVolume
              )}`}
            />
            <StatCard
              label="Reserve Pool"
              value={`₹${Intl.NumberFormat("en-IN").format(
                data.finance.reservePool
              )}`}
            />
            <StatCard
              label="Net Profit Margin"
              value={`${data.finance.netMargin}%`}
              tone="green"
            />
          </div>
        </Card>
      </section>
    </div>
  );
}