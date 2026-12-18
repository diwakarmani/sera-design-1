import { useState } from "react";
import { Badge, DataTable, Field, Menu, Modal, Switch } from "./ui";
import { EpisodeWizard, Uploader } from "./forms";
import { Data, Toggle, useApp } from "./store";

const days = ["Dec 21", "Dec 22", "Dec 23", "Dec 24", "Dec 25", "Dec 26", "Dec 27", "Dec 28", "Dec 29", "Dec 30", "Dec 31", "Jan 1", "Jan 2", "Jan 3"];
const series = [272, 281, 284, 288, 292, 296, 301, 304, 306, 309, 311, 314, 316, 320];

function Stat({ label, value, delta }: { label: string; value: string; delta: number }) {
  return (<div className="stat"><span className="muted">{label}</span><h2>{value}</h2><span className={delta >= 0 ? "up" : "down"}>{delta >= 0 ? "↗" : "↘"} {delta >= 0 && "+"}{delta}%</span></div>);
}

export function Overview({ go }: { go: (p: string) => void }) {
  const { data, toast } = useApp();
  const [range, setRange] = useState(7); const [webinar, setWebinar] = useState(false);
  const shown = range === 7 ? series.slice(0, 7) : series; const labels = range === 7 ? days.slice(0, 7) : days;
  const min = 265, max = Math.max(...shown) + 5;
  const sat = 76.7;
  const top = [...data.episodes].sort((a, b) => b.plays - a.plays).slice(0, 3);
  return (
    <>
      <div className="card stats">
        <Stat label="New Subscribers" value="5,097" delta={33.45} /><Stat label="Streams" value="47,403" delta={-112.45} />
        <Stat label="Engagement Rate" value="25.81" delta={62.52} /><Stat label="Avg. watch time" value="45,4 min" delta={4.46} />
      </div>
      <div className="grid-2">
        <div>
          <div className="card pad">
            <div className="row between"><div><span className="muted">Audience</span><h2>301,097</h2><span className="up">↗ +58.31% <span className="muted">for {range} last days</span></span></div>
              <select className="input sm" value={range} onChange={(e) => { setRange(Number(e.target.value)); toast(`Showing last ${e.target.value} days`, "info"); }}><option value={7}>7 days</option><option value={14}>14 days</option></select></div>
            <div className="chart">{shown.map((v, i) => (<div key={i} className="col" title={`${labels[i]}: ${v}k`}><div className="barv" style={{ height: ((v - min) / (max - min)) * 100 + "%" }} /><small className="muted">{labels[i]}</small></div>))}</div>
          </div>
          <div className="card pad">
            <div className="row between"><span className="muted">Popular episodes</span><button className="link" onClick={() => go("episodes")}>See all</button></div>
            {top.map((e, i) => (<div key={e.id} className="pop"><span className="num">{i + 1}</span><div className="grow"><b>{e.title}</b><br /><small className="muted">Guest: {e.guest}</small></div><span className="muted">{(e.plays / 1000).toFixed(2)}m</span><Badge v={e.status} /></div>))}
          </div>
        </div>
        <div>
          <div className="card pad">
            <div className="row between"><span className="muted">Audience satisfaction</span><Menu items={[{ label: "Refresh", onClick: () => toast("Data refreshed") }, { label: "Export PNG", onClick: () => toast("Exported chart.png", "info") }]} /></div>
            <svg viewBox="0 0 200 110" className="gauge"><path d="M 20 100 A 80 80 0 0 1 180 100" pathLength={100} className="g-bg" /><path d="M 20 100 A 80 80 0 0 1 180 100" pathLength={100} className="g-fg" strokeDasharray={`${sat} 100`} /><text x="100" y="86" textAnchor="middle">{sat}%</text></svg>
            <div className="row between muted"><small>0%</small><small>Based on likes / dislikes</small><small>100%</small></div>
          </div>
          <div className="card promo">
            <div className="row between"><small>Webinars</small><Menu items={[{ label: "Dismiss", onClick: () => toast("Webinar dismissed", "info") }]} /></div>
            <h3>Learn how you can earn more then 20% each month!</h3><p>Join our webinar and learn how to increase more then 20% your monthly income</p>
            <button className="link white" onClick={() => setWebinar(true)}>Learn more</button>
          </div>
        </div>
      </div>
      {webinar && <WebinarModal onClose={() => setWebinar(false)} />}
    </>
  );
}

function WebinarModal({ onClose }: { onClose: () => void }) {
  const { toast } = useApp(); const [email, setEmail] = useState(""); const [err, setErr] = useState("");
  return (
    <Modal title="Register for the webinar" onClose={onClose}>
      <Field label="Email" error={err}><input className={`input ${err ? "bad" : ""}`} value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
      <div className="modal-f"><button className="btn ghost" onClick={onClose}>Cancel</button>
        <button className="btn primary" onClick={() => { if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErr("Enter a valid email"); toast("Registered! Check your inbox."); onClose(); }}>Register</button></div>
    </Modal>
  );
}

export function Inbox() {
  const { data, set, toast } = useApp(); const [open, setOpen] = useState<number | null>(null);
  const m = data.messages.find((x) => x.id === open);
  return (
    <div className="card">
      {data.messages.map((x) => (
        <div key={x.id} className={`msg ${x.read ? "" : "unread"}`} onClick={() => { setOpen(x.id); set("messages", data.messages.map((y) => y.id === x.id ? { ...y, read: true } : y)); }}>
          <b>{x.from}</b><span className="grow">{x.subject}</span><small className="muted">{x.time}</small>
        </div>
      ))}
      {!data.messages.length && <p className="muted center pad">Inbox is empty</p>}
      {m && <Modal title={m.subject} onClose={() => setOpen(null)}><p className="muted">From {m.from} · {m.time}</p><p>{m.body}</p>
        <div className="modal-f"><button className="btn ghost" onClick={() => { set("messages", data.messages.filter((x) => x.id !== m.id)); setOpen(null); toast("Message deleted", "info"); }}>Delete</button>
          <button className="btn primary" onClick={() => { setOpen(null); toast("Reply sent"); }}>Reply</button></div></Modal>}
    </div>
  );
}

export function Alerts() {
  const { data, set, toast } = useApp();
  return (
    <div className="card pad">
      <div className="row between"><span className="muted">{data.alerts.filter((a) => !a.read).length} unread</span>
        <button className="btn ghost" onClick={() => { set("alerts", data.alerts.map((a) => ({ ...a, read: true }))); toast("All alerts marked as read"); }}>Mark all read</button></div>
      {data.alerts.map((a) => (
        <div key={a.id} className={`msg ${a.read ? "" : "unread"}`}><span className={`dot ${a.level}`} /><span className="grow">{a.text}</span><small className="muted">{a.time}</small>
          <button className="btn ghost" onClick={() => set("alerts", data.alerts.map((x) => x.id === a.id ? { ...x, read: !x.read } : x))}>{a.read ? "Unread" : "Read"}</button>
          <button className="icon-btn" onClick={() => { set("alerts", data.alerts.filter((x) => x.id !== a.id)); toast("Alert dismissed", "info"); }}>✕</button></div>
      ))}
      {!data.alerts.length && <p className="muted center">No alerts 🎉</p>}
    </div>
  );
}

export function Episodes() {
  const { data, set, toast } = useApp(); const [wiz, setWiz] = useState(false); const [del, setDel] = useState<number | null>(null);
  return (
    <>
      <div className="row between page-actions"><span className="muted">Manage your episodes</span><button className="btn primary" onClick={() => setWiz(true)}>+ New episode</button></div>
      <DataTable rows={data.episodes} searchKeys={["title", "guest"]} filter={{ key: "status", label: "Status", options: ["Live", "Scheduled", "Draft"] }}
        cols={[{ key: "title", label: "Title", sortable: true }, { key: "guest", label: "Guest", sortable: true }, { key: "duration", label: "Duration", sortable: true, render: (r) => r.duration + " min" },
          { key: "plays", label: "Plays", sortable: true, render: (r) => r.plays.toLocaleString() }, { key: "date", label: "Date", sortable: true }, { key: "status", label: "Status", sortable: true, render: (r) => <Badge v={r.status} /> }]}
        actions={(r) => <Menu items={[{ label: r.status === "Live" ? "Unpublish" : "Publish", onClick: () => { set("episodes", data.episodes.map((e) => e.id === r.id ? { ...e, status: e.status === "Live" ? "Draft" : "Live" } : e)); toast(r.status === "Live" ? "Episode unpublished" : "Episode published"); } }, { label: "Delete", danger: true, onClick: () => setDel(r.id) }]} />} />
      {wiz && <EpisodeWizard onClose={() => setWiz(false)} />}
      {del !== null && <Modal title="Delete episode?" onClose={() => setDel(null)}><p>This cannot be undone.</p><div className="modal-f"><button className="btn ghost" onClick={() => setDel(null)}>Cancel</button>
        <button className="btn danger" onClick={() => { set("episodes", data.episodes.filter((e) => e.id !== del)); setDel(null); toast("Episode deleted", "info"); }}>Delete</button></div></Modal>}
    </>
  );
}

export const Media = () => <Uploader />;

export function Contacts() {
  const { data, set, toast } = useApp(); const [add, setAdd] = useState(false);
  return (
    <>
      <div className="row between page-actions"><span className="muted">People you work with</span><button className="btn primary" onClick={() => setAdd(true)}>+ Add contact</button></div>
      <DataTable rows={data.contacts} searchKeys={["name", "email", "company"]} filter={{ key: "role", label: "Role", options: ["Guest", "Sponsor", "Editor", "Producer"] }}
        cols={[{ key: "name", label: "Name", sortable: true }, { key: "email", label: "Email" }, { key: "role", label: "Role", sortable: true }, { key: "company", label: "Company", sortable: true }, { key: "status", label: "Status", sortable: true, render: (r) => <Badge v={r.status} /> }]}
        actions={(r) => <button className="icon-btn" onClick={() => { set("contacts", data.contacts.filter((c) => c.id !== r.id)); toast(`${r.name} removed`, "info"); }}>🗑</button>} />
      {add && <ContactForm onClose={() => setAdd(false)} />}
    </>
  );
}

function ContactForm({ onClose }: { onClose: () => void }) {
  const { data, set, toast } = useApp(); const [v, setV] = useState({ name: "", email: "", role: "Guest", company: "" }); const [err, setErr] = useState<Record<string, string>>({});
  function save() {
    const x: Record<string, string> = {};
    if (!v.name.trim()) x.name = "Name is required"; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) x.email = "Valid email required";
    setErr(x); if (Object.keys(x).length) return;
    set("contacts", [{ id: Date.now(), ...v, status: "Pending" }, ...data.contacts]); toast("Contact added"); onClose();
  }
  return (
    <Modal title="Add contact" onClose={onClose}>
      <Field label="Name" error={err.name}><input className={`input ${err.name ? "bad" : ""}`} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
      <Field label="Email" error={err.email}><input className={`input ${err.email ? "bad" : ""}`} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
      <Field label="Role"><select className="input" value={v.role} onChange={(e) => setV({ ...v, role: e.target.value })}><option>Guest</option><option>Sponsor</option><option>Editor</option><option>Producer</option></select></Field>
      <Field label="Company" optional><input className="input" value={v.company} onChange={(e) => setV({ ...v, company: e.target.value })} /></Field>
      <div className="modal-f"><button className="btn ghost" onClick={onClose}>Cancel</button><button className="btn primary" onClick={save}>Save</button></div>
    </Modal>
  );
}

export function Subscribers() {
  const { data } = useApp();
  return <DataTable rows={data.subscribers} searchKeys={["name", "email", "country"]} filter={{ key: "plan", label: "Plan", options: ["Free", "Pro", "Team"] }}
    cols={[{ key: "name", label: "Name", sortable: true }, { key: "email", label: "Email" }, { key: "country", label: "Country", sortable: true }, { key: "plan", label: "Plan", sortable: true, render: (r) => <Badge v={r.plan} /> }, { key: "joined", label: "Joined", sortable: true }]} />;
}

export function Toggles({ list }: { list: "channels" | "integrations" | "settings" }) {
  const { data, set, toast } = useApp();
  const items = data[list] as Toggle[];
  return (
    <div className="card pad">
      {items.map((t) => (
        <div key={t.id} className="toggle-row"><div className="grow"><b>{t.label}</b><br /><small className="muted">{t.desc}</small></div>
          <Switch on={t.on} onChange={(on) => { set(list, items.map((x) => x.id === t.id ? { ...x, on } : x) as Data[typeof list]); toast(`${t.label} ${on ? "enabled" : "disabled"}`, on ? "success" : "info"); }} /></div>
      ))}
    </div>
  );
}

export function Materials() {
  const { toast } = useApp();
  const docs = ["Sponsor media kit.pdf", "Episode outline template.docx", "Brand guidelines.pdf", "Interview questions.docx"];
  return <div className="card pad">{docs.map((d) => (<div key={d} className="toggle-row"><span className="ext">{d.split(".").pop()!.toUpperCase()}</span><span className="grow">{d}</span><button className="btn ghost" onClick={() => toast(`Downloading ${d}…`, "info")}>Download</button></div>))}</div>;
}

export function Reports() {
  const { toast } = useApp(); const [type, setType] = useState("Audience"); const [from, setFrom] = useState(""); const [to, setTo] = useState("");
  const err = from && to && to < from ? "End date must be after start date" : "";
  return (
    <div className="card pad narrow">
      <Field label="Report type"><select className="input" value={type} onChange={(e) => setType(e.target.value)}><option>Audience</option><option>Revenue</option><option>Engagement</option></select></Field>
      <Field label="From"><input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
      <Field label="To" error={err}><input type="date" className={`input ${err ? "bad" : ""}`} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      <button className="btn primary" onClick={() => { if (!from || !to) return toast("Pick a date range first", "error"); if (err) return; toast(`${type} report generated`); }}>Generate report</button>
    </div>
  );
}

export function Settings() {
  const { user, updateUser, toast, reset } = useApp(); const [v, setV] = useState(user!); const [err, setErr] = useState<Record<string, string>>({});
  function save() {
    const x: Record<string, string> = {};
    if (v.name.trim().length < 2) x.name = "Name is too short"; if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) x.email = "Valid email required"; if (!v.podcast.trim()) x.podcast = "Required";
    setErr(x); if (Object.keys(x).length) return; updateUser(v); toast("Profile saved");
  }
  return (
    <>
      <div className="card pad narrow"><h3>Profile</h3>
        <Field label="Name" error={err.name}><input className={`input ${err.name ? "bad" : ""}`} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></Field>
        <Field label="Email" error={err.email}><input className={`input ${err.email ? "bad" : ""}`} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></Field>
        <Field label="Podcast" error={err.podcast}><input className={`input ${err.podcast ? "bad" : ""}`} value={v.podcast} onChange={(e) => setV({ ...v, podcast: e.target.value })} /></Field>
        <button className="btn primary" onClick={save}>Save changes</button></div>
      <h3 className="sec">Preferences</h3><Toggles list="settings" />
      <div className="page-actions"><button className="btn ghost" onClick={() => { reset(); toast("Demo data reset", "info"); }}>Reset demo data</button></div>
    </>
  );
}
