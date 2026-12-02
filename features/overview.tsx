"use client";
import Link from "next/link";
import { useState } from "react";
import { Building2, DoorOpen, Users, UserRound, Wallet, Zap, Plus, ChartNoAxesColumn, ChevronRight, TriangleAlert } from "lucide-react";
import { Card } from "@/components/ui";
import { PageHeader, Stat, Progress, Ratio, KeyValue, monthLabel } from "@/components/workspace";
import { MonthSelect } from "@/components/filters";
import { useResource } from "@/lib/use-resource";
import { ResourceState, DataTable, Pagination } from "@/components/data-ui";
import { currentMonth, money } from "@/lib/api";
import type { Dashboard, Page } from "@/lib/models";
type Row = {
  id: string;
  name: string;
  managers: string;
  rooms: number;
  rentRemaining: string;
  electricityRemaining: string;
};
export function Overview() {
  const [month, setMonth] = useState(currentMonth());
  const [page, setPage] = useState(1);
  const stats = useResource<Dashboard>("/dashboard?month=" + month);
  const houses = useResource<Page<Row>>(`/reports/houses?month=${month}&page=${page}`);
  const d = stats.data;
  return <>
    <PageHeader title="Overview" description="Property performance at a glance">
      <MonthSelect value={month} onChange={(v) => { setMonth(v); setPage(1); }} />
    </PageHeader>
    <ResourceState loading={stats.loading} error={stats.error}>{d && <>
      <div className="stats four">
        <Stat icon={Building2} label="Houses" value={d.houses} tinted />
        <Stat icon={DoorOpen} label="Rooms" value={d.rooms} tone="aqua" tinted />
        <Stat icon={Users} label="Occupied" value={d.occupied} tone="green" tinted />
        <Stat icon={DoorOpen} label="Vacant" value={d.vacant} tone="purple" tinted />
      </div>
      <div className="ledger-grid">{(["rent", "electricity"] as const).map((type) => {
        const s = d[type], I = type === "rent" ? Wallet : Zap;
        const total = Number(s.amountMinor);
        const rate = total > 0 ? Math.min(100, Math.max(0, Number(s.paidMinor) / total * 100)) : 0;
        return <Card className="ledger-card" key={type}>
          <div className="section-heading">
            <h2 className="icon-title">
              <I />
              {type === "rent" ? "Rent" : "Electricity"}
            </h2>
            <Link className="text-link green" href={`/${type}?month=${month}`}>View details <ChevronRight /></Link>
          </div>
          <div className="ledger-values">
            <div>
              <span>{type === "rent" ? "Expected" : "Billed"}</span>
              <b>{money(s.amountMinor)}</b>
            </div>
            <div>
              <span>Collected</span>
              <b className="green-text">{money(s.paidMinor)}</b>
            </div>
            <div>
              <span>Remaining</span>
              <b>{money(s.remainingMinor)}</b>
            </div>
          </div>
          <Progress value={rate} label={`${type} collected`} />
          <div className="progress-caption">
            <span>{Math.round(rate)}% collected</span>
            <span>{monthLabel(month)}</span>
          </div>
        </Card>;
      })}</div>
      <div className="split overview-grid">
        <div className="stack">
          <Card className="house-summary">
            <div className="section-heading">
              <h2 className="icon-title"><ChartNoAxesColumn />Collection by house</h2>
              <Link className="button primary" href="/houses"><Plus />Add house</Link>
            </div>
            <ResourceState loading={houses.loading} error={houses.error}>
              <DataTable headers={["House", "Manager", "Rooms", "Rent due", "Electricity due"]} rows={houses.data?.data.map(h => [<Link key={h.id} className="strong text-link" href={`/houses/${h.id}`}>{h.name}</Link>, h.managers, h.rooms, money(h.rentRemaining), money(h.electricityRemaining)]) || []} />
              <Pagination meta={houses.data?.meta} onPage={setPage} />
            </ResourceState>
          </Card>
          <Card>
            <div className="section-heading">
              <h2>Quick actions</h2>
              <span className="muted">Property management</span>
            </div>
            <div className="quick-actions">{[[Building2, "Add house", "/houses"], [DoorOpen, "Add room", "/houses?action=add-room"], [Users, "Add manager", "/managers"], [UserRound, "Add resident", "/residents"]].map(([Icon, label, href], i) => {
              const I = Icon as typeof Building2;
              return <Link className={`quick-action ${i % 2 ? "purple" : "blue"}`} key={String(label)} href={String(href)}>
                <span>
                  <I />
                </span>
                {String(label)}
              </Link>;
            })}</div>
          </Card>
        </div>
        <div className="stack">
          <Card>
            <h2>Occupancy</h2>
            <div className="occupancy-content">
              <Ratio occupied={d.occupied} total={d.rooms} />
              <div className="occupancy-values">
                <KeyValue label="Occupied">{d.occupied}</KeyValue>
                <KeyValue label="Vacant">{d.vacant}</KeyValue>
                <KeyValue label="Total">{d.rooms}</KeyValue>
              </div>
            </div>
          </Card>
          <Card className="attention">
            <h2 className="icon-title"><TriangleAlert />Needs attention</h2>
            {(["rent", "electricity"] as const).map(type => {
              const s = d[type], I = type === "rent" ? Wallet : Zap;
              return <Link key={type} href={`/${type}?month=${month}`}>
                <span className="stat-icon green">
                  <I />
                </span>
                <span>
                  <strong>
                    {s.due} {type === "rent" ? "rooms" : "bills"}
                  </strong>
                  <small>{type === "rent" ? "Rent due" : "Electricity due"}</small>
                </span>
                <b>{money(s.remainingMinor)}</b>
                <ChevronRight />
              </Link>;
            })}
          </Card>
        </div>
      </div>
    </>}</ResourceState>
  </>;
}
