import { useAuth } from "../state/AuthContext";
import { Card, PageHeader, StatCard } from "../components/ui";

export default function ProfilePage() {
  const { user, policy } = useAuth();

  return (
    <>
      <PageHeader title="Sovereign Profile" subtitle={`Member since ${new Date(user.memberSince).toLocaleDateString()}`} />
      <Card className="p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto]">
          <div className="flex items-start gap-4">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-gold text-black font-display text-3xl">
              {user.name?.[0]}
            </div>
            <div>
              <div className="text-2xl font-semibold">{user.name}</div>
              <div className="text-white/70">{user.phone}</div>
              <div className="text-white/70">{user.email}</div>
              <div className="mt-3 flex flex-wrap gap-2">
                {user.platforms.map((p) => <span key={p} className="rounded-full bg-white/5 px-3 py-1 text-sm text-gold">{p}</span>)}
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-gold/30 bg-gold/10 px-6 py-4 text-center">
            <div className="text-sm text-gold/70">Trust Score</div>
            <div className="font-display text-5xl text-gold">{user.trustScore}</div>
          </div>
        </div>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <StatCard label="Protection Days" value={user.protectionDays} />
        <StatCard label="Events Covered" value={user.eventsCovered} />
        <StatCard label="Active Tier" value={policy?.tier || "Standard"} helper={`₹${policy?.weeklyPremium || 40} / week`} />
      </div>

      <div className="mt-6 grid gap-4">
        <Card className="p-5">
          <div className="font-medium text-gold">Verification Documents</div>
          <div className="mt-2 text-white/60">KYC and platform verification slots are ready for upload integration.</div>
        </Card>
        <Card className="p-5">
          <div className="font-medium text-gold">Payment Methods</div>
          <div className="mt-2 text-white/60">UPI/bank payout configuration can be connected here for real credits.</div>
        </Card>
        <Card className="p-5">
          <div className="font-medium text-gold">Privacy & Security</div>
          <div className="mt-2 text-white/60">Biometric entry and token-based sessions are enabled in the demo flow.</div>
        </Card>
      </div>
    </>
  );
}
