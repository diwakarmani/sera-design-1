import { FormEvent, DragEvent, useRef, useState } from "react";
import { Episode, useApp } from "./store";
import { Field, Modal } from "./ui";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login() {
  const { login, toast } = useApp();
  const [v, setV] = useState({ email: "", password: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    const x: Record<string, string> = {};
    if (!v.email) x.email = "Email is required"; else if (!emailRe.test(v.email)) x.email = "Enter a valid email";
    if (!v.password) x.password = "Password is required"; else if (v.password.length < 6) x.password = "At least 6 characters";
    setErr(x); if (Object.keys(x).length) return;
    setBusy(true);
    setTimeout(() => { login({ name: "Nick Shchadov", email: v.email, podcast: "KuJi Podcast" }); toast("Welcome back, Nick!"); }, 700);
  }
  return (
    <div className="login-wrap">
      <form className="card login" onSubmit={submit} noValidate>
        <div className="logo-mark">🎙</div>
        <h2>Sign in to PodCaster</h2>
        <p className="muted">Demo: any valid email and a password with 6+ characters.</p>
        <Field label="Email" error={err.email}><input className={`input ${err.email ? "bad" : ""}`} value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} placeholder="nick@kuji.com" autoFocus /></Field>
        <Field label="Password" error={err.password}><input className={`input ${err.password ? "bad" : ""}`} type="password" value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} placeholder="••••••" /></Field>
        <button className="btn primary full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

type Draft = { title: string; guest: string; date: string; duration: string; status: Episode["status"]; notes: string };
export function EpisodeWizard({ onClose }: { onClose: () => void }) {
  const { data, set, toast } = useApp();
  const [step, setStep] = useState(0);
  const [d, setD] = useState<Draft>({ title: "", guest: "", date: "", duration: "", status: "Draft", notes: "" });
  const [err, setErr] = useState<Record<string, string>>({});
  const up = (k: keyof Draft, val: string) => setD({ ...d, [k]: val });

  function validate(s: number) {
    const x: Record<string, string> = {};
    if (s === 0) {
      if (d.title.trim().length < 3) x.title = "Title is required (min 3 characters)";
      if (!d.guest.trim()) x.guest = "Guest name is required";
    }
    if (s === 1) {
      if (!d.date) x.date = "Publish date is required";
      const n = Number(d.duration);
      if (!d.duration) x.duration = "Duration is required"; else if (!(n >= 1 && n <= 300)) x.duration = "Enter 1–300 minutes";
    }
    setErr(x); return !Object.keys(x).length;
  }
  const next = () => validate(step) && setStep(step + 1);
  function finish() {
    if (!validate(0)) return setStep(0);
    if (!validate(1)) return setStep(1);
    const ep: Episode = { id: Date.now(), title: d.title.trim(), guest: d.guest.trim(), duration: Number(d.duration), status: d.status, plays: 0, date: d.date };
    set("episodes", [ep, ...data.episodes]);
    toast(`Episode “${ep.title}” created`); onClose();
  }
  return (
    <Modal title="New episode" onClose={onClose} wide>
      <div className="steps">{["Details", "Schedule", "Review"].map((s, i) => (<div key={s} className={`step ${i === step ? "active" : ""} ${i < step ? "done" : ""}`}>{i + 1}. {s}</div>))}</div>
      {step === 0 && <>
        <Field label="Episode title" error={err.title}><input className={`input ${err.title ? "bad" : ""}`} value={d.title} onChange={(e) => up("title", e.target.value)} autoFocus /></Field>
        <Field label="Guest" error={err.guest}><input className={`input ${err.guest ? "bad" : ""}`} value={d.guest} onChange={(e) => up("guest", e.target.value)} /></Field>
        <Field label="Notes" optional><textarea className="input" rows={3} value={d.notes} onChange={(e) => up("notes", e.target.value)} /></Field>
      </>}
      {step === 1 && <>
        <Field label="Publish date" error={err.date}><input type="date" className={`input ${err.date ? "bad" : ""}`} value={d.date} onChange={(e) => up("date", e.target.value)} /></Field>
        <Field label="Duration (minutes)" error={err.duration}><input type="number" className={`input ${err.duration ? "bad" : ""}`} value={d.duration} onChange={(e) => up("duration", e.target.value)} /></Field>
        <Field label="Status"><select className="input" value={d.status} onChange={(e) => up("status", e.target.value)}><option>Draft</option><option>Scheduled</option><option>Live</option></select></Field>
      </>}
      {step === 2 && <dl className="review">
        <dt>Title</dt><dd>{d.title}</dd><dt>Guest</dt><dd>{d.guest}</dd><dt>Date</dt><dd>{d.date}</dd>
        <dt>Duration</dt><dd>{d.duration} min</dd><dt>Status</dt><dd>{d.status}</dd><dt>Notes</dt><dd>{d.notes || "—"}</dd>
      </dl>}
      <div className="modal-f">
        <button className="btn ghost" disabled={step === 0} onClick={() => { setErr({}); setStep(step - 1); }}>Previous</button>
        {step < 2 ? <button className="btn primary" onClick={next}>Next</button> : <button className="btn primary" onClick={finish}>Finish</button>}
      </div>
    </Modal>
  );
}

type Up = { id: number; name: string; size: number; progress: number; error?: string };
const ALLOWED = ["mp3", "wav", "m4a", "pdf", "xls", "xlsx", "doc", "docx", "jpg", "png", "ai"];
export function Uploader() {
  const { toast } = useApp();
  const [files, setFiles] = useState<Up[]>([]);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  function add(list: FileList | null) {
    if (!list) return;
    Array.from(list).forEach((f) => {
      const id = Date.now() + Math.random(); const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
      const error = !ALLOWED.includes(ext) ? "Unsupported file type" : f.size > 10 * 1024 * 1024 ? "File exceeds 10 MB" : undefined;
      setFiles((x) => [{ id, name: f.name, size: f.size, progress: error ? 0 : 1, error }, ...x]);
      if (error) return toast(`${f.name}: ${error}`, "error");
      const t = setInterval(() => setFiles((x) => x.map((u) => {
        if (u.id !== id) return u;
        const p = Math.min(100, u.progress + 8 + Math.random() * 14);
        if (p >= 100) { clearInterval(t); toast(`${u.name} uploaded`); }
        return { ...u, progress: p };
      })), 250);
    });
  }
  const drop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };
  const kb = (n: number) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.ceil(n / 1024) + " KB");

  return (
    <div className="upload card">
      <div className={`drop ${over ? "over" : ""}`} onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <div className="drop-icon">⇪</div><p>Drag and Drop file</p><span className="muted">or</span>
        <button className="btn primary" onClick={() => input.current?.click()}>Browse</button>
        <input ref={input} type="file" multiple hidden onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <small className="muted">Max 10 MB · {ALLOWED.join(", ")}</small>
      </div>
      <ul className="files">
        {!files.length && <li className="muted">No files yet</li>}
        {files.map((f) => (
          <li key={f.id}>
            <span className="ext">{f.name.split(".").pop()?.toUpperCase()}</span>
            <div className="grow"><b>{f.name}</b><small className="muted">{kb(f.size)}{f.error && <span className="err"> · {f.error}</span>}</small>
              {!f.error && <div className="bar"><div style={{ width: f.progress + "%" }} /></div>}</div>
            <span>{f.error ? "✕" : f.progress >= 100 ? "✓" : Math.round(f.progress) + "%"}</span>
            <button className="icon-btn" onClick={() => setFiles(files.filter((x) => x.id !== f.id))} aria-label="Remove">🗑</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
