import { ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useApp } from "./store";

export function Toasts() {
  const { toasts } = useApp();
  return (
    <div className="toasts">
      {toasts.map((t) => (<div key={t.id} className={`toast ${t.kind}`}>{t.kind === "success" ? "✓" : t.kind === "error" ? "!" : "i"} <span>{t.msg}</span></div>))}
    </div>
  );
}

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={onClose}>
      <div className={`modal ${wide ? "wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-h"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close">✕</button></div>
        {children}
      </div>
    </div>
  );
}

export function Switch({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return <button role="switch" aria-checked={on} className={`switch ${on ? "on" : ""}`} onClick={() => onChange(!on)}><span /></button>;
}

export function Menu({ items }: { items: { label: string; onClick: () => void; danger?: boolean }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="menu-wrap" ref={ref}>
      <button className="dots" onClick={() => setOpen(!open)} aria-label="More">•••</button>
      {open && <div className="menu">{items.map((i) => (<button key={i.label} className={i.danger ? "danger" : ""} onClick={() => { setOpen(false); i.onClick(); }}>{i.label}</button>))}</div>}
    </div>
  );
}

export function Field({ label, error, children, optional }: { label: string; error?: string; children: ReactNode; optional?: boolean }) {
  return (
    <label className="field"><span>{label}{optional && <em> (optional)</em>}</span>{children}{error && <small className="err">{error}</small>}</label>
  );
}

export type Col<T> = { key: keyof T & string; label: string; sortable?: boolean; render?: (r: T) => ReactNode };
export function DataTable<T extends { id: number }>({
  rows, cols, searchKeys, filter, actions, empty = "No results", pageSize = 6,
}: {
  rows: T[]; cols: Col<T>[]; searchKeys: (keyof T & string)[];
  filter?: { key: keyof T & string; label: string; options: string[] };
  actions?: (r: T) => ReactNode; empty?: string; pageSize?: number;
}) {
  const [q, setQ] = useState(""); const [f, setF] = useState("All");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const [page, setPage] = useState(1);

  const view = useMemo(() => {
    let r = rows.filter((x) => searchKeys.some((k) => String(x[k]).toLowerCase().includes(q.toLowerCase())));
    if (filter && f !== "All") r = r.filter((x) => String(x[filter.key]) === f);
    if (sort) r = [...r].sort((a: any, b: any) => (a[sort.key] > b[sort.key] ? 1 : a[sort.key] < b[sort.key] ? -1 : 0) * sort.dir);
    return r;
  }, [rows, q, f, sort, searchKeys, filter]);

  const pages = Math.max(1, Math.ceil(view.length / pageSize));
  const cur = Math.min(page, pages);
  const slice = view.slice((cur - 1) * pageSize, cur * pageSize);

  return (
    <div className="card">
      <div className="toolbar">
        <input className="input" placeholder="Search…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        {filter && (
          <select className="input" value={f} onChange={(e) => { setF(e.target.value); setPage(1); }} aria-label={filter.label}>
            <option>All</option>{filter.options.map((o) => <option key={o}>{o}</option>)}
          </select>
        )}
        {(q || f !== "All" || sort) && <button className="btn ghost" onClick={() => { setQ(""); setF("All"); setSort(null); }}>Clear</button>}
        <span className="muted count">{view.length} item{view.length !== 1 && "s"}</span>
      </div>
      <table className="table">
        <thead><tr>
          {cols.map((c) => (
            <th key={c.key} className={c.sortable ? "sortable" : ""} onClick={() => c.sortable && setSort(sort?.key === c.key ? { key: c.key, dir: (sort.dir * -1) as 1 | -1 } : { key: c.key, dir: 1 })}>
              {c.label}{sort?.key === c.key && (sort.dir === 1 ? " ▲" : " ▼")}
            </th>
          ))}
          {actions && <th />}
        </tr></thead>
        <tbody>
          {slice.map((r) => (
            <tr key={r.id}>
              {cols.map((c) => <td key={c.key}>{c.render ? c.render(r) : String(r[c.key])}</td>)}
              {actions && <td className="right">{actions(r)}</td>}
            </tr>
          ))}
          {!slice.length && <tr><td colSpan={cols.length + 1} className="muted center">{empty}</td></tr>}
        </tbody>
      </table>
      <div className="pager">
        <button className="btn ghost" disabled={cur === 1} onClick={() => setPage(cur - 1)}>Prev</button>
        <span className="muted">Page {cur} / {pages}</span>
        <button className="btn ghost" disabled={cur === pages} onClick={() => setPage(cur + 1)}>Next</button>
      </div>
    </div>
  );
}

export const Badge = ({ v }: { v: string }) => <span className={`badge b-${v.toLowerCase()}`}>{v}</span>;
