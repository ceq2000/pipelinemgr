import { Link } from "@tanstack/react-router";
import { PageHeader, StageBadge, usd } from "@/components/crm";
import { stageById, stages, useStore } from "@/lib/store";

const today = () => new Date().toISOString().slice(0, 10);

export function Dashboard() {
  const opps = useStore((s) => s.opportunities);
  const accounts = useStore((s) => s.accounts);
  const acts = useStore((s) => s.activities);
  const accName = (id: string) => accounts.find((a) => a.id === id)?.name ?? "";

  const amt = (n: unknown) => Number(n) || 0;
  const open = opps.filter((o) => !stageById(o.stage_id)?.closed);
  const total = open.reduce((n, o) => n + amt(o.amount_usd), 0);
  const weighted = open.reduce((n, o) => n + amt(o.amount_usd) * (stageById(o.stage_id)?.probability ?? 0), 0);
  const won = opps.filter((o) => stageById(o.stage_id)?.name === "Closed Won").reduce((n, o) => n + amt(o.amount_usd), 0);
  const overdue = open.filter((o) => o.next_step_date && o.next_step_date < today());

  const byStage = stages.map((s) => {
    const list = opps.filter((o) => o.stage_id === s.id);
    return { ...s, count: list.length, amount: list.reduce((n, o) => n + amt(o.amount_usd), 0) };
  });
  const max = Math.max(1, ...byStage.map((s) => s.amount));

  const tiles = [
    { label: "Open pipeline", value: usd(total), hint: `${open.length} open deals` },
    { label: "Weighted forecast", value: usd(weighted), hint: "Amount × stage probability" },
    { label: "Closed won", value: usd(won), hint: "All time" },
    { label: "Overdue next steps", value: String(overdue.length), hint: "Next-step date has passed" },
  ];

  return (
    <>
      <PageHeader title="Pipeline overview" />
      <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded border p-4">
            <div className="text-xs uppercase tracking-wide text-muted-foreground">{t.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{t.value}</div>
            <div className="mt-1 text-xs text-muted-foreground">{t.hint}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded border p-4">
          <h2 className="mb-3 font-medium">Pipeline by stage</h2>
          <ul className="flex flex-col gap-2">
            {byStage.map((s) => (
              <li key={s.id} className="grid grid-cols-[7.5rem_1fr_7rem] items-center gap-2 text-sm">
                <span><StageBadge name={s.name} /></span>
                <div className="h-3 rounded bg-muted" aria-hidden>
                  <div className="h-3 rounded bg-primary" style={{ width: `${(s.amount / max) * 100}%` }} />
                </div>
                <span className="text-right tabular-nums">{usd(s.amount)} · {s.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded border p-4">
          <h2 className="mb-3 font-medium">Needs attention</h2>
          {overdue.length === 0 ? (
            <p className="text-sm text-muted-foreground">No overdue next steps.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-sm">
              {overdue.map((o) => (
                <li key={o.id}>
                  <Link to="/opportunities/edit" search={{ id: o.id }} className="hover:underline">
                    <span className="font-medium">{accName(o.account_id)}</span>: {o.next_step}
                  </Link>
                  <span className="text-muted-foreground"> (due {o.next_step_date})</span>
                </li>
              ))}
            </ul>
          )}
          <h2 className="mb-2 mt-5 font-medium">Latest activity</h2>
          <ul className="flex flex-col gap-1 text-sm">
            {[...acts].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((a) => (
              <li key={a.id}><span className="text-muted-foreground">{a.date}</span> · {accName(a.account_id)} · {a.type}: {a.summary}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
