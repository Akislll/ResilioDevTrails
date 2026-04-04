import { Link } from "react-router-dom";
import { Card, GoldButton } from "../components/ui";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-app">
      <div className="hero-grid" />
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-20">
        <div className="text-center">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-gold/40 bg-gold/10 font-display text-4xl text-gold">
            R
          </div>
          <h1 className="font-display text-6xl text-gold md:text-7xl">RESILIO</h1>
          <p className="mt-4 text-xl uppercase tracking-[0.35em] text-gold/80">Protect Your Worker</p>
          <p className="mx-auto mt-5 max-w-3xl text-white/70">
            Dual-interface parametric protection for gig workers. Automated detection of weather and
            environmental disruptions. Dynamic pricing. Seamless zero-touch claims.
          </p>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <Card className="p-8">
            <div className="mb-3 inline-flex rounded-xl bg-gold/10 p-3 text-gold">Worker</div>
            <h2 className="font-display text-4xl text-gold">Worker Interface</h2>
            <p className="mt-4 text-white/70">
              Registration, geo-zones, policy selection, claim automation, payout visibility, and trust-score driven pricing.
            </p>
            <ul className="mt-6 space-y-2 text-white/80">
              <li>• Registration Process</li>
              <li>• Insurance Policy Management</li>
              <li>• Dynamic Premium Calculation</li>
              <li>• Claims Management</li>
            </ul>
            <div className="mt-8 flex gap-3">
              <Link to="/login"><GoldButton>Enter Worker</GoldButton></Link>
              <Link to="/register"><button className="btn-dark">New Member</button></Link>
            </div>
          </Card>

          <Card className="p-8">
            <div className="mb-3 inline-flex rounded-xl bg-gold/10 p-3 text-gold">Admin</div>
            <h2 className="font-display text-4xl text-gold">Admin Dashboard</h2>
            <p className="mt-4 text-white/70">
              Monitor triggers, pricing controls, fraud signals, member registry, and financial health across all zones.
            </p>
            <ul className="mt-6 space-y-2 text-white/80">
              <li>• Global risk overview</li>
              <li>• Parametric control center</li>
              <li>• Fraud detection</li>
              <li>• Financial audit</li>
            </ul>
            <div className="mt-8">
              <Link to="/admin/login"><GoldButton>Enter Admin</GoldButton></Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
