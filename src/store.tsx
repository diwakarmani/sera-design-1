import { createContext, useCallback, useContext, useEffect, useState, ReactNode } from "react";

export type Episode = { id: number; title: string; guest: string; duration: number; status: "Live" | "Draft" | "Scheduled"; plays: number; date: string };
export type Contact = { id: number; name: string; email: string; role: string; company: string; status: "Active" | "Pending" | "Blocked" };
export type Subscriber = { id: number; name: string; email: string; country: string; plan: "Free" | "Pro" | "Team"; joined: string };
export type Alert = { id: number; text: string; level: "info" | "warning" | "critical"; read: boolean; time: string };
export type Message = { id: number; from: string; subject: string; body: string; read: boolean; time: string };
export type Toggle = { id: string; label: string; desc: string; on: boolean };
export type User = { name: string; email: string; podcast: string };
type ToastItem = { id: number; kind: "success" | "error" | "info"; msg: string };

const names = ["Nurlan Saburov", "Amelia Stone", "Diego Ramos", "Priya Nair", "Tom Becker", "Sana Idris", "Lukas Meyer", "Chloe Park", "Omar Haddad", "Eva Lindqvist"];
const countries = ["USA", "India", "Germany", "Brazil", "UK", "Canada", "France", "Japan"];

const seed = {
  episodes: Array.from({ length: 14 }, (_, i): Episode => ({
    id: i + 1, title: `Kuji Podcast ${33 - i}: ${["Live", "Deep Dive", "Q&A", "Behind the Mic", "Growth"][i % 5]}`,
    guest: names[i % names.length], duration: 20 + ((i * 17) % 70),
    status: (["Live", "Draft", "Scheduled"] as const)[i % 3], plays: 1200 + ((i * 7919) % 9000),
    date: `2026-${String(12 - (i % 6)).padStart(2, "0")}-${String(1 + ((i * 5) % 27)).padStart(2, "0")}`,
  })),
  contacts: Array.from({ length: 12 }, (_, i): Contact => ({
    id: i + 1, name: names[i % names.length], email: `${names[i % names.length].split(" ")[0].toLowerCase()}${i}@mail.com`,
    role: ["Guest", "Sponsor", "Editor", "Producer"][i % 4], company: ["Acme", "Globex", "Initech", "Umbrella"][i % 4],
    status: (["Active", "Pending", "Blocked"] as const)[i % 3],
  })),
  subscribers: Array.from({ length: 18 }, (_, i): Subscriber => ({
    id: i + 1, name: names[(i * 3) % names.length], email: `sub${i}@mail.com`, country: countries[i % countries.length],
    plan: (["Free", "Pro", "Team"] as const)[i % 3], joined: `2026-${String(1 + (i % 12)).padStart(2, "0")}-${String(1 + ((i * 3) % 27)).padStart(2, "0")}`,
  })),
  alerts: [
    { id: 1, text: "Episode 33 reached 10k streams", level: "info", read: false, time: "2m ago" },
    { id: 2, text: "Storage is 91% full", level: "warning", read: false, time: "1h ago" },
    { id: 3, text: "RSS feed failed to sync with Apple Podcasts", level: "critical", read: true, time: "Yesterday" },
  ] as Alert[],
  messages: [
    { id: 1, from: "Amelia Stone", subject: "Guest availability next week", body: "Hi! I can do Tuesday or Thursday for the recording. Let me know what works.", read: false, time: "09:12" },
    { id: 2, from: "Acme Sponsors", subject: "Q1 ad slot confirmation", body: "Please confirm the 30s mid-roll slot for episodes 34–38.", read: false, time: "Yesterday" },
    { id: 3, from: "Diego Ramos", subject: "Edited audio ready", body: "The final cut of episode 32 is uploaded to Media.", read: true, time: "Mon" },
  ] as Message[],
  channels: [
    { id: "apple", label: "Apple Podcasts", desc: "Distribute episodes to Apple Podcasts", on: true },
    { id: "spotify", label: "Spotify", desc: "Distribute episodes to Spotify", on: true },
    { id: "youtube", label: "YouTube Music", desc: "Publish audio as video", on: false },
    { id: "amazon", label: "Amazon Music", desc: "Distribute to Amazon Music", on: false },
  ] as Toggle[],
  integrations: [
    { id: "slack", label: "Slack", desc: "Post new episodes to a channel", on: false },
    { id: "zapier", label: "Zapier", desc: "Automate workflows", on: true },
    { id: "ga", label: "Google Analytics", desc: "Track website listens", on: true },
    { id: "mailchimp", label: "Mailchimp", desc: "Sync subscribers to a list", on: false },
  ] as Toggle[],
  settings: [
    { id: "emailNotif", label: "Email notifications", desc: "Get a summary email every morning", on: true },
    { id: "push", label: "Push notifications", desc: "Alert me when an episode goes live", on: true },
    { id: "autoPublish", label: "Auto-publish scheduled episodes", desc: "Publish at the scheduled time", on: false },
    { id: "weekly", label: "Weekly report", desc: "Receive analytics every Monday", on: true },
  ] as Toggle[],
};
export type Data = typeof seed;

type Ctx = {
  user: User | null; login: (u: User) => void; logout: () => void; updateUser: (u: User) => void;
  data: Data; set: <K extends keyof Data>(k: K, v: Data[K]) => void;
  toast: (msg: string, kind?: ToastItem["kind"]) => void; toasts: ToastItem[];
  reset: () => void;
};
const C = createContext<Ctx>(null!);
export const useApp = () => useContext(C);

function load<T>(k: string, d: T): T {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; }
}

export function Provider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => load("pc_user", null));
  const [data, setData] = useState<Data>(() => load("pc_data", seed));
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => { localStorage.setItem("pc_data", JSON.stringify(data)); }, [data]);
  useEffect(() => { user ? localStorage.setItem("pc_user", JSON.stringify(user)) : localStorage.removeItem("pc_user"); }, [user]);

  const toast = useCallback((msg: string, kind: ToastItem["kind"] = "success") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, kind, msg }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  const value: Ctx = {
    user, login: setUser, updateUser: setUser,
    logout: () => { setUser(null); },
    data, set: (k, v) => setData((d) => ({ ...d, [k]: v })),
    toast, toasts, reset: () => { setData(seed); },
  };
  return <C.Provider value={value}>{children}</C.Provider>;
}
