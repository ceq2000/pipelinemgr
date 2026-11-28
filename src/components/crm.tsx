import { useMemo, useState, type ReactNode } from "react";

export type Column<T> = { key: string; label: string; value: (r: T) => string | number; render?: (r: T) => ReactNode };

export function DataTable<T extends { id: string }>({
  rows, columns, onRowClick, toolbar,
}: { rows: T[]; columns: Column<T>[]; onRowClick?: (r: T) => void; toolbar?: ReactNode }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);

  const shown = useMemo(() => {
    const needle = q.toLowerCase();
    let r = needle
      ? rows.filter((row) => columns.some((c) => String(c.value(row)).toLowerCase().includes(needle)))
      : rows;
    if (sort) {
      const col = columns.find((c) => c.key === sort.key)!;
      r = [...r].sort((a, b) => {
        const x = col.value(a), y = col.value(b);
        return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y))) * sort.dir;
      });
    }
    return r;
  }, [rows, columns, q, sort]);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <input className="crm-input max-w-xs" placeholder="Filter…" aria-label="Filter rows" value={q} onChange={(e) => setQ(e.target.value)} />
        {toolbar}
        <span className="self-center text-sm text-muted-foreground">{shown.length} rows</span>
      </div>
      <div className="overflow-x-auto rounded border">
        <table className="w-full text-sm">
          <thead className="bg-muted">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="cursor-pointer select-none whitespace-nowrap px-3 py-2 text-left font-medium"
                  onClick={() => setSort((s) => (s?.key === c.key ? { key: c.key, dir: s.dir === 1 ? -1 : 1 } : { key: c.key, dir: 1 }))}>
                  {c.label}{sort?.key === c.key ? (sort.dir === 1 ? " ▲" : " ▼") : ""}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="cursor-pointer border-t hover:bg-accent" onClick={() => onRowClick?.(r)}>
                {columns.map((c) => (
                  <td key={c.key} className="whitespace-nowrap px-3 py-2">{c.render ? c.render(r) : c.value(r)}</td>
                ))}
              </tr>
            ))}
            {shown.length === 0 && (
              <tr><td colSpan={columns.length} className="px-3 py-6 text-center text-muted-foreground">No entries</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const tierClass: Record<string, string> = { A: "badge-a", B: "badge-b", C: "badge-c" };
export function TierBadge({ tier }: { tier: string }) {
  return <span className={`badge ${tierClass[tier] ?? "badge-c"}`}>{tier}</span>;
}
const stageClass: Record<string, string> = {
  "Prospecting": "badge-s1", "Discovery": "badge-s2", "Demo / Pilot": "badge-s3", "Proposal": "badge-s4",
  "Negotiation": "badge-s5", "Closed Won": "badge-won", "Closed Lost": "badge-lost",
};
export function StageBadge({ name }: { name: string }) {
  return <span className={`badge ${stageClass[name] ?? "badge-s1"}`}>{name}</span>;
}

export type Field = {
  name: string; label: string; type?: "text" | "number" | "date" | "textarea" | "select";
  options?: { value: string; label: string }[]; required?: boolean;
};

export function EntityForm({
  fields, initial, onSubmit, onCancel,
}: { fields: Field[]; initial: Record<string, unknown>; onSubmit: (v: Record<string, unknown>) => void; onCancel: () => void }) {
  const [v, setV] = useState<Record<string, unknown>>(initial);
  const set = (k: string, val: unknown) => setV((p) => ({ ...p, [k]: val }));
  return (
    <form className="grid max-w-3xl grid-cols-1 gap-4 md:grid-cols-2"
      onSubmit={(e) => { e.preventDefault(); onSubmit(v); }}>
      {fields.map((f) => {
        const val = (v[f.name] ?? "") as string | number;
        const wide = f.type === "textarea";
        return (
          <label key={f.name} className={`flex flex-col gap-1 text-sm ${wide ? "md:col-span-2" : ""}`}>
            <span className="font-medium">{f.label}{f.required && " *"}</span>
            {f.type === "textarea" ? (
              <textarea className="crm-input min-h-20" value={val} onChange={(e) => set(f.name, e.target.value)} />
            ) : f.type === "select" ? (
              <select className="crm-input" required={f.required} value={val} onChange={(e) => set(f.name, e.target.value)}>
                <option value="">—</option>
                {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            ) : (
              <input className="crm-input" type={f.type ?? "text"} required={f.required} value={val}
                onChange={(e) => set(f.name, f.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} />
            )}
          </label>
        );
      })}
      <div className="flex gap-2 md:col-span-2">
        <button type="submit" className="crm-btn-primary">Save</button>
        <button type="button" className="crm-btn" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export function PageHeader({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
      <h1 className="text-xl font-semibold">{title}</h1>
      {action}
    </div>
  );
}

export const usd = (n: number) => `$${Math.round(n ?? 0).toLocaleString("en-US")}`;
