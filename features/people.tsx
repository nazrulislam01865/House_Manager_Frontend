"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Plus, X, Lock } from "lucide-react";
import { PageHeader, Initials, KeyValue } from "@/components/workspace";
import { useSearchQuery } from "@/lib/use-search-query";
import { Card, Button, Field, SearchField, Modal, Badge, Note, } from "@/components/ui";
import { ResourceState, DataTable, Pagination, RecordSelect, type SelectRecord, useAction, formValue as value, } from "@/components/data-ui";
import { HouseSelect } from "@/components/filters";
import { useResource } from "@/lib/use-resource";
import { write, money, toMinor, currentMonth, major } from "@/lib/api";
import type { Manager, Resident, Page } from "@/lib/models";
function ManagerForm({ manager, onSaved, onCancel, }: {
  manager?: Manager;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const a = useAction(onSaved);
  return (<form className="stack" key={manager?.id || "new"} onSubmit={async (e) => {
    e.preventDefault();
    const f = e.currentTarget, d = new FormData(f);
    const body = {
      name: value(d, "name"),
      phone: value(d, "phone"),
      nid: value(d, "nid"),
      ...(value(d, "password") ? { password: value(d, "password") } : {}),
    };
    const ok = await a.run(() => write(manager ? "/managers/" + manager.id : "/managers", manager
      ? { ...body, active: manager.active, version: manager.version }
      : body, manager ? "PATCH" : "POST"), "Manager saved");
    if (ok && !manager)
      f.reset();
  }}>
    {!manager && <div className="section-heading">
      <h2>Add manager</h2>
      {onCancel && <button type="button" className="icon-button" aria-label="Close add manager" onClick={onCancel}>
        <X />
      </button>}
    </div>}
    <Field label="Full name">
      <input name="name" placeholder="Full name" required defaultValue={manager?.name} />
    </Field>
    <Field label="Mobile number">
      <input name="phone" type="tel" required inputMode="tel" pattern="(?:\+880|0)1[3-9][0-9]{8}" title="Enter a valid Bangladesh mobile number (013–019) or +8801XXXXXXXXX" placeholder="01XXXXXXXXX" defaultValue={manager?.phone} />
    </Field>
    <Field label="NID number">
      <input name="nid" required inputMode="numeric" pattern="(?:[0-9]{10}|[0-9]{13}|[0-9]{17})" maxLength={17} defaultValue={manager?.nid || ""} placeholder="10, 13 or 17 digit NID" autoComplete="off" />
    </Field>
    <Field label={manager ? "New app password (optional)" : "App password"}>
      <input name="password" type="password" minLength={8} maxLength={8} inputMode="numeric" pattern="[0-9]{8}" title="Enter exactly 8 numeric digits" required={!manager} autoComplete="new-password" placeholder={manager ? "Leave blank to keep current PIN; enter 8 digits to change" : "Exactly 8 numeric digits"} />
    </Field>
    <div className="access-summary">
      <h2 className="icon-title"><Lock />Access</h2>
      <KeyValue label="Platform">Mobile app only</KeyValue>
      <KeyValue label="Scope">Own records</KeyValue>
      <p className="muted">Managers sign in using their phone and app password.</p>
      {!manager && <Link className="text-link" href="/houses">Manage house assignments</Link>}
    </div>
    <Note>Assign houses from the house detail page after creation. Unassigned managers have no house access. The 8-digit app PIN is securely hashed by the backend and never displayed again.</Note>
    {a.feedback}
    <div className="form-actions">
      <Button type={onCancel ? "button" : "reset"} variant="soft" onClick={onCancel}>
        Cancel
      </Button>
      <Button disabled={a.busy}>
        {a.busy ? "Saving…" : manager ? "Save changes" : "Create manager"}
      </Button>
    </div>
  </form>);
}
export function Managers() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState("");
  const [adding, setAdding] = useState(true);
  useSearchQuery(setSearch, setPage);
  const [edit, setEdit] = useState<Manager>();
  const [confirm, setConfirm] = useState(false);
  const list = useResource<Page<Manager>>(`/managers?search=${encodeURIComponent(search)}&page=${page}`);
  const selected = list.data?.data.find(m => m.id === selectedId) || list.data?.data[0];
  const a = useAction(() => {
    list.refresh();
    setConfirm(false);
    setSelectedId("");
  });
  return (<>
    <PageHeader title="Managers" description="Assign managers to houses">
      <Button variant="green" onClick={() => { setAdding(true); requestAnimationFrame(() => document.getElementById("add-manager-panel")?.querySelector<HTMLInputElement>("input")?.focus()); }}><Plus />Add manager</Button>
    </PageHeader>
    <div className={`split people-layout ${!adding ? "single-panel" : ""}`}>
      <div className="stack"><Card className="people-list">
        <SearchField value={search} onChange={(v) => {
          setSearch(v);
          setPage(1);
        }} placeholder="Search managers…" />
        <ResourceState loading={list.loading} error={list.error}>
          <DataTable headers={["Name", "NID", "Assigned house", "Status", "Action"]} rows={list.data?.data.map((m) => [
            <div key="name" className="identity"><Initials name={m.name} /><b>{m.name}</b></div>,
            m.nid ? `••••${m.nid.slice(-4)}` : "Not added",
            m.houses.map((h) => h.name).join(", ") || "Unassigned",
            <Badge key="s" status={m.active ? "Active" : "Inactive"} />,
            <Button key="a" variant="text" onClick={() => setSelectedId(m.id)}>
              Manage
            </Button>,
          ]) || []} />
          <Pagination meta={list.data?.meta} onPage={setPage} />
        </ResourceState>
      </Card>
        {selected && <Card className="manager-detail">
          <div className="identity">
            <Initials name={selected.name} large />
            <div>
              <h2>{selected.name}</h2>
              <small>{selected.houses.map(h => h.name).join(", ") || "Unassigned"}</small>
            </div>
          </div>
          <KeyValue label="Mobile">{selected.phone}</KeyValue>
          <KeyValue label="NID">{selected.nid ? `••••${selected.nid.slice(-4)}` : "Not added"}</KeyValue>
          <div className="section-heading manager-actions">
            <Button variant="soft" onClick={() => setEdit(selected)}>Edit details</Button>
            {selected.houses.length ? selected.houses.map(h => <Link className="button soft" key={h.id} href={`/houses/${h.id}`}>Manage {selected.houses.length > 1 ? h.name : "assignment"}</Link>) : <Link className="button soft" href="/houses">Assign house</Link>}
          </div>
          <Button className="manager-deactivate" variant="text" onClick={() => setConfirm(true)}>{selected.active ? "Deactivate" : "Activate"}</Button>
        </Card>}
      </div>
      {adding && <div id="add-manager-panel"><Card><ManagerForm onSaved={list.refresh} onCancel={() => setAdding(false)} /></Card></div>}
    </div>
    {edit && (<Modal title="Edit manager" onClose={() => setEdit(undefined)}>
      <ManagerForm manager={edit} onCancel={() => setEdit(undefined)} onSaved={() => {
        setEdit(undefined);
        setSelectedId("");
        list.refresh();
      }} />
    </Modal>)}
    {confirm && selected && (<Modal title={`${selected.active ? "Deactivate" : "Activate"} ${selected.name}?`} onClose={() => setConfirm(false)}>
      <p>
        Records and assignments retain their history. Deactivation removes
        access.
      </p>
      {a.feedback}
      <Button disabled={a.busy} variant="danger" onClick={() => a.run(() => write("/managers/" + selected.id, {
        name: selected.name,
        phone: selected.phone,
        ...(selected.nid ? { nid: selected.nid } : {}),
        active: !selected.active,
        version: selected.version,
      }, "PATCH"))}>
        Confirm
      </Button>
    </Modal>)}
  </>);
}
export function Residents() {
  const [house, setHouse] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [roomHouse, setRoomHouse] = useState("");
  const [prefill, setPrefill] = useState("");
  const [adding, setAdding] = useState(true);
  const [roomRecord, setRoomRecord] = useState<SelectRecord>();
  const [rent, setRent] = useState("");
  const onRoom = useCallback((record?: SelectRecord) => { setRoomRecord(record); setRent(record?.rentMinor ? major(record.rentMinor) : ""); }, []);
  useSearchQuery(setSearch, setPage);
  const [edit, setEdit] = useState<Resident>();
  const [modal, setModal] = useState("");
  const list = useResource<Page<Resident>>(`/residents?search=${encodeURIComponent(search)}&page=${page}${house ? "&houseId=" + house : ""}`);
  const a = useAction(() => {
    list.refresh();
    setEdit(undefined);
    setModal("");
  });
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setRoomHouse(p.get("house") || "");
    setPrefill(p.get("room") || "");
  }, []);
  return (<>
    <PageHeader title="Residents" description="Manage tenancy and room assignments">
      <Button variant="green" onClick={() => { setEdit(undefined); setAdding(true); requestAnimationFrame(() => document.getElementById("resident-panel")?.querySelector<HTMLInputElement>("input")?.focus()); }}><Plus />Add resident</Button>
    </PageHeader>
    <div className={`split residents-layout ${!adding ? "single-panel" : ""}`}>
      <Card className="people-list">
        <div className="filter-grid">
          <HouseSelect value={house} onChange={(v) => {
            setHouse(v);
            setPage(1);
          }} />
          <SearchField value={search} onChange={(v) => {
            setSearch(v);
            setPage(1);
          }} placeholder="Search name or room" />
        </div>
        <ResourceState loading={list.loading} error={list.error}>
          <DataTable headers={["Name", "House / Room", "Rent", "Status", "Action"]} rows={list.data?.data.map((r) => [
            <div className="identity" key="name"><Initials name={r.name} /><b>{r.name}</b></div>,
            r.roomNumber
              ? `${r.houseName} / ${r.roomNumber}`
              : "No current tenancy",
            r.rentMinor ? money(r.rentMinor) : "—",
            <Badge key="s" status={r.tenancyId ? "Active" : r.active ? "Unassigned" : "Inactive"} />,
            <Button key="a" variant="text" onClick={() => { setEdit(r); setAdding(true); }}>
              Manage
            </Button>,
          ]) || []} />
          <Pagination meta={list.data?.meta} onPage={setPage} />
        </ResourceState>
      </Card>
      {adding && <div id="resident-panel"><Card className="resident-form">
        <form className="stack full-form" key={edit?.id || "new"} onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget, d = new FormData(f);
          const identity = {
            name: value(d, "name"),
            phone: value(d, "phone"),
          };
          const ok = await a.run(() => write(edit ? "/residents/" + edit.id : "/residents", edit
            ? { ...identity, version: edit.version }
            : {
              ...identity,
              roomId: value(d, "room"),
              startDate: value(d, "date"),
              rentMinor: toMinor(value(d, "rent")),
            }, edit ? "PATCH" : "POST"), "Resident saved");
          if (ok) {
            f.reset();
            setRoomHouse("");
            setPrefill("");
            setRoomRecord(undefined);
            setRent("");
          }
        }}>
          <div className="section-heading">
            <h2>{edit ? "Manage resident" : "Add resident"}</h2>
            <button type="button" className="icon-button" aria-label="Close resident form" onClick={() => { setAdding(false); setEdit(undefined); }}>
              <X />
            </button>
          </div>
          <Field label="Full name">
            <input name="name" placeholder="Full name" defaultValue={edit?.name} required />
          </Field>
          <Field label="Mobile number">
            <input name="phone" type="tel" inputMode="tel" pattern="(?:\+880|0)1[3-9][0-9]{8}" title="Enter a valid Bangladesh mobile number (013–019) or +8801XXXXXXXXX" defaultValue={edit?.phone} placeholder="Mobile number" required />
          </Field>
          {!edit ? (<>
            <div className="form-grid two">
              <RecordSelect label="House" name="house" endpoint="/houses" required onChange={(id) => { setRoomHouse(id); setPrefill(""); setRoomRecord(undefined); setRent(""); }} defaultValue={roomHouse} />
              {roomHouse ? <RecordSelect key={roomHouse} label="Vacant room" name="room" endpoint={`/rooms?houseId=${roomHouse}`} required defaultValue={prefill} onRecordChange={onRoom} /> : <Field label="Room">
                <select disabled aria-label="Vacant room">
                  <option>Select a house first</option>
                </select>
              </Field>}
            </div>
            <div className="form-grid two">
              <Field label="Monthly rent (BDT)">
                <input name="rent" type="number" min="0" step="0.01" value={rent} onChange={e => setRent(e.target.value)} required placeholder="Monthly rent" />
              </Field>
              <Field label="Meter number">
                <input readOnly value={roomRecord?.meter || "Not linked"} />
              </Field>
            </div>
            <Field label="Move-in date">
              <input name="date" type="date" defaultValue={currentMonth() + "-01"} required />
            </Field>
            <Note>
              Choose a vacant room. Meter linking belongs to the room.
              Month-boundary occupancy is required.
            </Note>
            <p className="muted">Created by admin</p>
          </>) : (<>
            <Note>
              {edit.houseName || "No current room"}{" "}
              {edit.roomNumber ? "· Room " + edit.roomNumber : ""} · Meter{" "}
              {edit.meter || "not linked"}
            </Note>
            {!edit.tenancyId && (<div className="row actions-wrap">
              <Button type="button" variant="soft" disabled={!edit.active} onClick={() => setModal("allocate")}>
                Allocate room
              </Button>
              <Button type="button" variant="outline" disabled={a.busy} onClick={() => a.run(() => write("/residents/" + edit.id, {
                name: edit.name,
                phone: edit.phone,
                version: edit.version,
                active: !edit.active,
              }, "PATCH"))}>
                {edit.active
                  ? "Deactivate account"
                  : "Reactivate account"}
              </Button>
            </div>)}
            {edit.tenancyId && (<div className="row actions-wrap">
              <Button type="button" variant="soft" onClick={() => setModal("terms")}>
                Change rent
              </Button>
              <Button type="button" variant="soft" onClick={() => setModal("move")}>
                Move room
              </Button>
              <Button type="button" variant="outline" onClick={() => setModal("end")}>
                End tenancy
              </Button>
            </div>)}
          </>)}
          {a.feedback}
          <div className="form-actions">
            <Button variant="soft" type="button" onClick={() => { setEdit(undefined); setAdding(false); setRoomHouse(""); setPrefill(""); setRoomRecord(undefined); setRent(""); }}>
              Cancel
            </Button>
            <Button disabled={a.busy}>
              {edit ? "Save profile" : "Create resident"}
            </Button>
          </div>
        </form>
      </Card></div>}
    </div>
    {modal === "allocate" && edit && !edit.tenancyId && (<Modal title="Allocate existing resident" onClose={() => setModal("")}>
      <ResidentAllocation residentId={edit.id} onSaved={() => {
        setModal("");
        setEdit(undefined);
        list.refresh();
      }} />
    </Modal>)}
    {modal && edit?.tenancyId && (<Modal title={modal === "terms"
      ? "Change rent"
      : modal === "move"
        ? "Move resident"
        : "End tenancy"} onClose={() => setModal("")}>
      <form className="stack" onSubmit={async (e) => {
        e.preventDefault();
        const d = new FormData(e.currentTarget), day = value(d, "date");
        await a.run(() => {
          const body = modal === "terms"
            ? {
              effectiveFrom: day,
              amountMinor: toMinor(value(d, "rent")),
            }
            : modal === "move"
              ? {
                effectiveDate: day,
                roomId: value(d, "room"),
                rentMinor: toMinor(value(d, "rent")),
              }
              : { endDate: day, reason: value(d, "reason") };
          return write("/tenancies/" +
            edit.tenancyId +
            "/" +
            (modal === "terms" ? "rent-terms" : modal), body);
        });
      }}>
        {modal === "move" && (<RecordSelect name="room" label="Destination room" endpoint="/rooms" required />)}
        <Field label="Effective date">
          <input name="date" type="date" required />
        </Field>
        {modal !== "end" ? (<Field label="Monthly rent (BDT)">
          <input name="rent" type="number" min="0" step="0.01" required />
        </Field>) : (<Field label="Reason">
          <input name="reason" required />
        </Field>)}
        <Note>
          Use the first day of a month. Complete final meter billing before
          moving or ending a tenancy. Existing bills remain with their
          original tenancy.
        </Note>
        {a.feedback}
        <Button disabled={a.busy}>Confirm change</Button>
      </form>
    </Modal>)}
  </>);
}
function ResidentAllocation({ residentId, onSaved, }: {
  residentId: string;
  onSaved: () => void;
}) {
  const a = useAction(onSaved);
  return (<form className="stack" onSubmit={async (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    await a.run(() => write("/tenancies", {
      residentId,
      roomId: value(d, "room"),
      startDate: value(d, "date"),
      rentMinor: toMinor(value(d, "rent")),
    }), "Room allocated");
  }}>
    <RecordSelect label="Destination room" name="room" endpoint="/rooms" required />
    <Field label="Start date">
      <input name="date" type="date" required />
    </Field>
    <Field label="Monthly rent (BDT)">
      <input name="rent" type="number" min="0" step="0.01" required />
    </Field>
    <Note>
      Use a month-boundary date. Previous tenancy bills stay with their
      original tenancy.
    </Note>
    {a.feedback}
    <Button disabled={a.busy}>Allocate room</Button>
  </form>);
}
