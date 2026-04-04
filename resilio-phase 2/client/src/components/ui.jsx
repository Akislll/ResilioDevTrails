export function Card({ className = "", children }) {
  return <div className={`panel ${className}`}>{children}</div>;
}

export function GoldButton({ className = "", children, ...props }) {
  return (
    <button className={`btn-gold ${className}`} {...props}>
      {children}
    </button>
  );
}

export function DarkButton({ className = "", children, ...props }) {
  return (
    <button className={`btn-dark ${className}`} {...props}>
      {children}
    </button>
  );
}

export function StatCard({ label, value, helper, tone = "gold" }) {
  return (
    <Card className="p-5">
      <div className="text-xs uppercase tracking-[0.2em] text-gold/70">{label}</div>
      <div className={`mt-2 text-3xl font-semibold ${tone === "green" ? "text-emerald-400" : tone === "red" ? "text-red-400" : "text-white"}`}>
        {value}
      </div>
      {helper && <div className="mt-1 text-sm text-white/60">{helper}</div>}
    </Card>
  );
}

export function PageHeader({ title, subtitle, right }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="font-display text-4xl text-gold">{title}</h1>
        {subtitle && <p className="mt-2 text-white/70">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}
