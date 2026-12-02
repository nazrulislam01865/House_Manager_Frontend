"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Building2, DoorOpen, Users, UserRound, Plus, Trash2, ChevronRight, X } from "lucide-react";
import { PageHeader, Stat, Progress, KeyValue } from "@/components/workspace";
import { useSearchQuery } from "@/lib/use-search-query";
import { Card, Button, Field, SearchField, Modal, Badge, Note, } from "@/components/ui";
import { ResourceState, DataTable, Pagination, RecordSelect, useAction, formValue as value, } from "@/components/data-ui";
import { useResource } from "@/lib/use-resource";
import { write, money, toMinor, major, currentDate } from "@/lib/api";
import type { House, Room, Page } from "@/lib/models";
function HouseForm({ house, onSaved, onCancel }: {
  house?: House;
  onSaved: () => void;
  onCancel?: () => void;
}) {
  const action = useAction(onSaved);
  return (<form className="stack full-form" key={house?.id || "new"} onSubmit={async (e) => {
    e.preventDefault();
    const form = e.currentTarget, d = new FormData(form);
    const manager = value(d, "manager");
    const body = {
      name: value(d, "name"),
      address: value(d, "address"),
      managerIds: manager
        ? [manager]
        : house?.managers.map((x) => x.id) || [],
    };
    const ok = await action.run(() => write(house ? "/houses/" + house.id : "/houses", house ? { ...body, version: house.version } : body, house ? "PATCH" : "POST"), "House saved");
    if (ok && !house)
      form.reset();
  }}>
    {!house && <div className="section-heading">
      <h2>Add house</h2>
      {onCancel && <button type="button" className="icon-button" aria-label="Close add house" onClick={onCancel}>
        <X />
      </button>}
    </div>}
    <Field label="House name">
      <input name="name" placeholder="House name" defaultValue={house?.name} required maxLength={200} />
    </Field>
    <Field label="Address">
      <input name="address" placeholder="Address" defaultValue={house?.address} required maxLength={200} />
    </Field>
    <RecordSelect label="Assign manager" placeholder="Select manager" name="manager" endpoint="/managers" />
    <Note>Managers can manage only their own records in assigned houses.</Note>
    {action.feedback}
    <div className="form-actions">
      <Button type={onCancel ? "button" : "reset"} variant="soft" onClick={onCancel}>
        Cancel
      </Button>
      <Button disabled={action.busy}>
        {action.busy ? "Saving…" : house ? "Save changes" : "Create house"}
      </Button>
    </div>
  </form>);
}
export function Houses() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [edit, setEdit] = useState<House>();
  const chooseRoom = useSearchParams().get("action") === "add-room";
  const [adding, setAdding] = useState(!chooseRoom);
  useEffect(() => {
    if (chooseRoom)
      setAdding(false);
  }, [chooseRoom]);
  useSearchQuery(setSearch, setPage);
  const list = useResource<Page<House>>(`/houses?search=${encodeURIComponent(search)}&page=${page}`);
  function openForm() { setAdding(true); requestAnimationFrame(() => document.getElementById("add-house-panel")?.querySelector<HTMLInputElement>("input")?.focus()); }
  return <>
    <PageHeader title="Houses" description="Manage your properties">
      <Button variant="green" onClick={openForm}><Plus />Add house</Button>
    </PageHeader>
    <div className={`split houses-layout ${!adding ? "single-panel" : ""}`}>
      <Card className="house-list-panel">
        <div className="section-heading">
          <h2>{chooseRoom ? "Choose a house to add a room" : "All houses"}</h2>
          {list.data && <span className="count-pill">{list.data.meta.total} properties</span>}
        </div>
        <SearchField value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search houses" />
        <ResourceState loading={list.loading} error={list.error}>
          <div className="house-list">
            {list.data?.data.map(h => <Card className="house-card" key={h.id}>
              <div className="section-heading">
                <div className="identity">
                  <span className="stat-icon blue">
                    <Building2 />
                  </span>
                  <div>
                    <h2>{h.name}</h2>
                    <small>{h.address}</small>
                  </div>
                </div>
                <Link className="text-link green" href={`/houses/${h.id}${chooseRoom ? "?action=add-room" : ""}`}>
                  {chooseRoom ? "Add room" : "View house"} <ChevronRight />
                </Link>
              </div>
              <KeyValue label="Rooms">{h.roomCount}</KeyValue>
              <KeyValue label="Manager">{h.managers.map(m => m.name).join(", ") || "Unassigned"}</KeyValue>
              <div className="section-heading house-occupancy">
                <small>{h.occupied} occupied</small>
                <Button variant="soft" onClick={() => setEdit(h)}>Edit</Button>
              </div>
              <Progress value={h.roomCount ? h.occupied / h.roomCount * 100 : 0} label={`${h.name} occupancy`} />
            </Card>)}
            {!list.data?.data.length && <div className="empty">No houses found.</div>}
          </div>
          <Pagination meta={list.data?.meta} onPage={setPage} />
        </ResourceState>
      </Card>
      {adding && <div id="add-house-panel">
        <Card className="add-house">
          <HouseForm onSaved={list.refresh} onCancel={() => setAdding(false)} />
        </Card>
      </div>}
    </div>
    {edit && <Modal title="Edit house" onClose={() => setEdit(undefined)}>
      <HouseForm house={edit} onSaved={() => { setEdit(undefined); list.refresh(); }} onCancel={() => setEdit(undefined)} />
    </Modal>}
  </>;
}
function RoomForm({ houseId, room, onSaved, }: {
  houseId: string;
  room?: Room;
  onSaved: () => void;
}) {
  const a = useAction(onSaved);
  return (<form className="room-fields" onSubmit={async (e) => {
    e.preventDefault();
    const f = e.currentTarget, d = new FormData(f);
    const ok = await a.run(() => {
      const body = { number: value(d, "number"), rentMinor: toMinor(value(d, "rent")) };
      return write(room ? "/rooms/" + room.id : "/rooms", room
        ? { ...body, version: room.version }
        : {
          ...body,
          houseId,
          meter: value(d, "meter") || undefined,
          installedAt: currentDate(),
        }, room ? "PATCH" : "POST");
    }, "Room saved");
    if (ok && !room)
      f.reset();
  }}>
    <Field label="Room number">
      <input name="number" placeholder="Room number" defaultValue={room?.number} required />
    </Field>
    <Field label="Monthly rent (BDT)">
      <input name="rent" type="number" min="0" step="0.01" placeholder="Monthly rent (BDT)" defaultValue={room ? major(room.rentMinor) : undefined} required />
    </Field>
    {!room && (<Field label="Meter number (optional)">
      <input name="meter" placeholder="Meter number (optional)" />
    </Field>)}
    <div className="room-form-footer">
      <small className="muted">{room ? "Changing room rent does not rewrite existing tenancy terms." : "Meter linking is optional until electricity billing starts."}</small>
      <Button disabled={a.busy}>Save room</Button>
    </div>
    {a.feedback}
  </form>);
}
export function HouseDetail({ id }: {
  id: string;
}) {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [tab, setTab] = useState("Rooms");
  const [modal, setModal] = useState("");
  const [room, setRoom] = useState<Room>();
  const [confirm, setConfirm] = useState("");
  const detail = useResource<House>("/houses/" + id);
  const rooms = useResource<Page<Room>>(`/rooms?houseId=${id}&page=${page}`);
  const refresh = () => {
    detail.refresh();
    rooms.refresh();
  };
  const a = useAction(() => {
    refresh();
    setModal("");
  });
  const h = detail.data;
  const addRoom = useSearchParams().get("action") === "add-room";
  useEffect(() => {
    if (h && addRoom && !detail.loading) {
      const frame = requestAnimationFrame(() => document.getElementById("add-room-panel")?.querySelector<HTMLInputElement>("input")?.focus());
      return () => cancelAnimationFrame(frame);
    }
  }, [h, addRoom, detail.loading]);
  return (<ResourceState loading={detail.loading} error={detail.error}>
    {h && (<>
      <PageHeader title={h.name} description={<><Link href="/houses">Houses</Link> / {h.name} · {h.address}</>}>
        <Button variant="white" onClick={() => setModal("edit")}>Edit house</Button>
        <Button variant="white" onClick={() => { setConfirm(""); setModal(h.roomCount ? "archive" : "delete"); }}>{h.roomCount ? "Archive house" : "Delete empty house"}</Button>
      </PageHeader>
      <div className="stats three">
        <Stat icon={DoorOpen} label="Rooms" value={h.roomCount} />
        <Stat icon={Users} label="Occupied" value={h.occupied} tone="green" />
        <Stat icon={DoorOpen} label="Vacant" value={h.roomCount - h.occupied} />
      </div>
      <Card className="manager-stat">
        <div className="identity">
          <span className="stat-icon blue">
            <UserRound />
          </span>
          <div>
            <small>Assigned manager</small>
            <h2>{h.managers.map(m => m.name).join(", ") || "Unassigned"}</h2>
          </div>
        </div>
        <Button variant="soft" onClick={() => setModal("assign")}>Change manager</Button>
      </Card>
      <Card>
        <div className="section-heading">
          <div className="tabs" role="group" aria-label="House details">{["Rooms", "Residents", "Collections"].map(t => <Button key={t} variant={tab === t ? "primary" : "soft"} aria-pressed={tab === t} onClick={() => setTab(t)}>{t}</Button>)}</div>
          {tab === "Rooms" && <Button onClick={() => document.getElementById("add-room-panel")?.querySelector<HTMLInputElement>("input")?.focus()}><Plus />Add room</Button>}
        </div>
        {tab === "Collections" ? (<div className="ledger-grid">
          <Link className="button primary" href={"/rent?house=" + id}>
            View rent
          </Link>
          <Link className="button primary" href={"/electricity?house=" + id}>
            View electricity
          </Link>
        </div>) : (<ResourceState loading={rooms.loading} error={rooms.error}>
          <DataTable headers={[
            "Room",
            "Resident",
            "Monthly rent",
            "Meter",
            "Status",
            "Action",
          ]} rows={rooms.data?.data
            .filter((r) => tab === "Rooms" || r.residentId)
            .map((r) => [
              r.number,
              r.residentName || "Unassigned",
              money(r.rentMinor),
              r.meter || "Not linked",
              <Badge key="s" status={r.residentId ? "Occupied" : "Vacant"} />,
              <div className="row" key="a">
                <Button variant="text" onClick={() => {
                  setRoom(r);
                  setModal("room");
                }}>
                  Edit
                </Button>
                {!r.residentId && (<Link className="text-link green" href={`/residents?room=${r.id}&house=${id}`}>
                  Assign resident
                </Link>)}
              </div>,
            ]) || []} />
          <Pagination meta={rooms.data?.meta} onPage={setPage} />
        </ResourceState>)}
      </Card>
      {tab === "Rooms" && <div id="add-room-panel">
        <Card className="room-form">
          <h2>Add room</h2>
          <RoomForm houseId={id} onSaved={refresh} />
        </Card>
      </div>}
      {modal === "edit" && (<Modal title="Edit house" onClose={() => setModal("")}>
        <HouseForm house={h} onSaved={() => {
          setModal("");
          refresh();
        }} />
      </Modal>)}
      {modal === "assign" && (<Modal title="Manager assignments" onClose={() => setModal("")}>
        <p>
          Currently:{" "}
          {h.managers.map((m) => m.name).join(", ") || "Unassigned"}
        </p>
        <form className="stack" onSubmit={async (e) => {
          e.preventDefault();
          const d = new FormData(e.currentTarget);
          const manager = value(d, "manager");
          await a.run(() => write("/houses/" + id + "/assignments", {
            version: h.version,
            managerIds: manager
              ? [
                ...new Set([
                  ...h.managers.map((m) => m.id),
                  manager,
                ]),
              ]
              : [],
          }));
        }}>
          <RecordSelect endpoint="/managers" label="Manager to add" name="manager" />
          <Note>
            Leave blank to remove all assignments. Existing record
            ownership is preserved.
          </Note>
          {a.feedback}
          <Button disabled={a.busy}>Save assignment</Button>
        </form>
      </Modal>)}
      {modal === "room" && room && (<Modal title={"Edit room " + room.number} onClose={() => setModal("")}>
        <RoomForm houseId={id} room={room} onSaved={() => {
          refresh();
          setModal("");
        }} />
        <Note>
          Use tenancy rent terms to change an existing resident’s rent.
        </Note>
        <RoomMeterForm room={room} onSaved={() => {
          refresh();
          setModal("");
        }} />
        {!room.residentId && (<Button variant="danger" disabled={a.busy} onClick={() => a.run(() => write("/rooms/" + room.id, { version: room.version }, "DELETE"), "Unused room deleted")}>
          Delete unused room
        </Button>)}
      </Modal>)}
      {["delete", "archive"].includes(modal) && (<Modal title={`${modal === "delete" ? "Delete" : "Archive"} ${h.name}?`} icon={<Trash2 />} onClose={() => setModal("")}>
        <p>
          {modal === "delete"
            ? "This empty house will be permanently deleted if it has no residents, bills or payments. This action cannot be undone."
            : "The house and its history remain in the database. End current and scheduled tenancies first."}
        </p>
        <Field label={"Type " + modal.toUpperCase() + " to confirm"}>
          <input value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        {a.feedback}
        <div className="form-actions">
          <Button variant="soft" onClick={() => setModal("")}>
            Cancel
          </Button>
          <Button variant="danger" disabled={a.busy || confirm !== modal.toUpperCase()} onClick={async () => {
            const ok = await a.run(() => write("/houses/" +
              id +
              (modal === "archive" ? "/archive" : ""), { version: h.version }, modal === "archive" ? "POST" : "DELETE"));
            if (ok)
              router.push("/houses");
          }}>
            {modal === "delete" ? "Delete" : "Archive"} house
          </Button>
        </div>
        <Note>Houses with billing history must be archived so payment records remain available.</Note>
      </Modal>)}
    </>)}
  </ResourceState>);
}
function RoomMeterForm({ room, onSaved }: {
  room: Room;
  onSaved: () => void;
}) {
  const a = useAction(onSaved);
  return (<form className="stack" onSubmit={async (e) => {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    await a.run(() => write(room.installationId
      ? "/meter-installations/" + room.installationId + "/replace"
      : "/rooms/" + room.id + "/meter-installations", {
      serial: value(d, "serial"),
      installedAt: value(d, "date"),
      baseline: value(d, "baseline"),
    }), "Meter saved");
  }}>
    <h3>{room.installationId ? "Replace meter" : "Link meter"}</h3>
    {room.installationId && (<Note>
      Issue the old meter’s final bill first. Replacement is supported at
      month boundaries.
    </Note>)}
    <Field label="Meter serial number">
      <input name="serial" required />
    </Field>
    <Field label="Installation date">
      <input name="date" type="date" required />
    </Field>
    <Field label="New meter baseline (kWh)">
      <input name="baseline" type="number" min="0" step="0.001" required />
    </Field>
    {a.feedback}
    <Button disabled={a.busy}>Save meter</Button>
  </form>);
}
