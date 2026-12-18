import { ReactNode, useState } from "react";
import { useApp } from "./store";
import { Menu, Modal, Toasts } from "./ui";
import { Login } from "./forms";
import * as P from "./pages";

const I = (s: string) => <span className="ico">{s}</span>;
type Item = { id: string; label: string; icon: string; badge?: number };

export default function App() {
  const { user, logout, toast, data } = useApp();
  const [page, setPage] = useState("overview"); const [confirm, setConfirm] = useState(false);
  if (!user) return <><Login /><Toasts /></>;

  const unreadAlerts = data.alerts.filter((a) => !a.read).length;
  const unreadMsgs = data.messages.filter((m) => !m.read).length;
  const top: Item[] = [{ id: "inbox", label: "Inbox", icon: "✉", badge: unreadMsgs }, { id: "alerts", label: "Alerts", icon: "⚡", badge: unreadAlerts }, { id: "overview", label: "Overview", icon: "▦" }];
  const pod: Item[] = [{ id: "episodes", label: "Episodes", icon: "🎙" }, { id: "media", label: "Media", icon: "▶" }, { id: "materials", label: "Materials", icon: "☰" }, { id: "contacts", label: "Contacts", icon: "👥" }];
  const ana: Item[] = [{ id: "subscribers", label: "Subscribers", icon: "☺", badge: data.subscribers.length }, { id: "channels", label: "Channels", icon: "◎" }, { id: "integrations", label: "Integrations", icon: "⬡" }, { id: "reports", label: "Reports", icon: "↗" }];
  const titles: Record<string, string> = { overview: "Overview", inbox: "Inbox", alerts: "Alerts", episodes: "Episodes", media: "Media", materials: "Materials", contacts: "Contacts", subscribers: "Subscribers", channels: "Channels", integrations: "Integrations", reports: "Reports", settings: "Settings" };

  const nav = (i: Item) => (
    <button key={i.id} className={`nav ${page === i.id ? "active" : ""}`} onClick={() => setPage(i.id)}>{I(i.icon)}<span>{i.label}</span>{!!i.badge && <em className={i.id === "subscribers" ? "pill" : ""}>{i.badge}</em>}</button>
  );
  const view: Record<string, ReactNode> = {
    overview: <P.Overview go={setPage} />, inbox: <P.Inbox />, alerts: <P.Alerts />, episodes: <P.Episodes />, media: <P.Media />, materials: <P.Materials />,
    contacts: <P.Contacts />, subscribers: <P.Subscribers />, channels: <P.Toggles list="channels" />, integrations: <P.Toggles list="integrations" />, reports: <P.Reports />, settings: <P.Settings />,
  };
  const initials = user.name.split(" ").map((w) => w[0]).join("").slice(0, 2);

  return (
    <div className="app">
      <aside className="side">
        <div className="user"><div className="avatar">{initials}</div><div className="grow"><b>{user.name}</b><small>{user.podcast}</small></div>
          <button className="plus" aria-label="New episode" onClick={() => setPage("episodes")}>+</button></div>
        <nav>{top.map(nav)}<div className="sec-l">Podcasts</div>{pod.map(nav)}<div className="sec-l">Analytics</div>{ana.map(nav)}</nav>
        <div className="foot"><div className="avatar mic">🎙</div><div className="grow"><b>PodCaster</b><small>ver. 0.234</small></div>
          <Menu items={[{ label: "Settings", onClick: () => setPage("settings") }, { label: "Help", onClick: () => toast("Docs opened in a new tab", "info") }, { label: "Log out", danger: true, onClick: () => setConfirm(true) }]} /></div>
      </aside>
      <main className="main"><h1 className="page-title">{titles[page]}</h1>{view[page]}</main>
      {confirm && <Modal title="Log out?" onClose={() => setConfirm(false)}><p>You will need to sign in again.</p>
        <div className="modal-f"><button className="btn ghost" onClick={() => setConfirm(false)}>Cancel</button><button className="btn danger" onClick={() => { setConfirm(false); logout(); toast("Logged out", "info"); }}>Log out</button></div></Modal>}
      <Toasts />
    </div>
  );
}
