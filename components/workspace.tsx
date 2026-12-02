import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Card } from "./ui";
export function PageHeader({ title, description, children }: {
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return <header className="page-banner">
    <div>
      <h1>{title}</h1>
      <div className="banner-description">{description}</div>
    </div>
    {children && <div className="banner-actions">{children}</div>}
  </header>;
}
export function Stat({ icon: Icon, label, value, tone = "blue", tinted = false }: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  tone?: "blue" | "green" | "purple" | "red" | "aqua";
  tinted?: boolean;
}) {
  return <Card className={`stat ${tinted ? `tinted ${tone}` : ""}`}>
    <span className={`stat-icon ${tone}`}>
      <Icon />
    </span>
    <div className="stat-copy">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </Card>;
}
export function Initials({ name, large = false }: {
  name: string;
  large?: boolean;
}) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AD";
  return <span className={`avatar ${large ? "large" : ""}`} aria-hidden="true">{initials}</span>;
}
export function Progress({ value, label }: {
  value: number;
  label: string;
}) {
  const percent = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
  return <div className="progress-track" role="progressbar" aria-label={label} aria-valuenow={Math.round(percent)} aria-valuemin={0} aria-valuemax={100}>
    <span style={{ width: `${percent}%` }} />
  </div>;
}
export function Ratio({ occupied, total }: {
  occupied: number;
  total: number;
}) {
  const ratio = total > 0 ? Math.min(100, Math.max(0, occupied / total * 100)) : 0;
  return <div className="occupancy-ring" role="img" aria-label={`${Math.round(ratio)} percent occupied`} style={{ background: `conic-gradient(var(--success) ${ratio}%, #dce5ed 0)` }}>
    <div>
      <strong>{Math.round(ratio)}%</strong>
      <span>Occupied</span>
    </div>
  </div>;
}
export function KeyValue({ label, children }: {
  label: ReactNode;
  children: ReactNode;
}) {
  return <div className="key-value"><span>{label}</span><strong>{children}</strong></div>;
}
export function monthLabel(month: string) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
    return month;
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${month}-01T00:00:00Z`));
}
