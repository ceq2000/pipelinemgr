import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { DataTable, EntityForm, PageHeader, StageBadge, TierBadge, usd, type Column, type Field } from "@/components/crm";
import {
  ACTIVITY_RESULTS, ACTIVITY_TYPES, LANGUAGES, TIERS, newId, stages, upsert, useStore,
  type Account, type Activity, type Opportunity,
} from "@/lib/store";

/* ---------- Accounts ---------- */

const accountColumns: Column<Account>[] = [
  { key: "rank", label: "Rank", value: (r) => r.rank },
  { key: "name", label: "Name", value: (r) => r.name },
  { key: "country", label: "Country", value: (r) => r.country },
  { key: "segment", label: "Segment", value: (r) => r.segment },
  { key: "tier", label: "Tier", value: (r) => r.tier, render: (r) => <TierBadge tier={r.tier} /> },
  { key: "score", label: "ICP score", value: (r) => r.score },
  { key: "wave", label: "Wave", value: (r) => r.wave },
  { key: "target_roles", label: "Target roles", value: (r) => r.target_roles },
  { key: "suggested_next_step", label: "Next step", value: (r) => r.suggested_next_step },
];

export function AccountsList() {
  const rows = useStore((s) => s.accounts);
  const nav = useNavigate();
  return (
    <>
      <PageHeader title="Accounts" action={<Link to="/accounts/edit" search={{}} className="crm-btn-primary">+ New account</Link>} />
      <DataTable rows={rows} columns={accountColumns} onRowClick={(r) => nav({ to: "/accounts/edit", search: { id: r.id } })} />
    </>
  );
}

const accountFields: Field[] = [
  { name: "name", label: "Name", required: true },
  { name: "rank", label: "Rank", type: "number" },
  { name: "country", label: "Country" },
  { name: "segment", label: "Segment" },
  { name: "tier", label: "Tier", type: "select", options: TIERS.map((t) => ({ value: t, label: t })) },
  { name: "score", label: "ICP score", type: "number" },
  { name: "wave", label: "Wave" },
  { name: "target_roles", label: "Target roles" },
  { name: "sources", label: "Sources" },
  { name: "suggested_next_step", label: "Suggested next step" },
  { name: "evidence", label: "Buying signal / evidence", type: "textarea" },
  { name: "suggested_angle", label: "Suggested angle", type: "textarea" },
];

export function AccountEdit({ id }: { id?: string }) {
  const existing = useStore((s) => s.accounts.find((a) => a.id === id));
  const nav = useNavigate();
  const back = () => nav({ to: "/accounts" });
  return (
    <>
      <PageHeader title={existing ? `Edit: ${existing.name}` : "New account"} />
      <EntityForm key={id ?? "new"} fields={accountFields} initial={existing ?? {}} onCancel={back}
        onSubmit={(v) => { upsert("accounts", { ...(v as Account), id: existing?.id ?? newId() }); back(); }} />
    </>
  );
}

/* ---------- Opportunities ---------- */

export function OppList() {
  const opps = useStore((s) => s.opportunities);
  const accounts = useStore((s) => s.accounts);
  const [acc, setAcc] = useState("");
  const nav = useNavigate();

  const columns: Column<Opportunity>[] = useMemo(() => {
    const accName = (id: string) => accounts.find((a) => a.id === id)?.name ?? "";
    const stageName = (id: string) => stages.find((s) => s.id === id)?.name ?? "";
    return [
      { key: "account", label: "Account", value: (r) => accName(r.account_id) },
      { key: "stage", label: "Stage", value: (r) => stageName(r.stage_id), render: (r) => <StageBadge name={stageName(r.stage_id)} /> },
      { key: "contact", label: "Contact", value: (r) => r.contact_name },
      { key: "title", label: "Title", value: (r) => r.contact_title },
      { key: "amount", label: "Amount (USD)", value: (r) => r.amount_usd, render: (r) => usd(r.amount_usd) },
      { key: "next_step", label: "Next step", value: (r) => r.next_step },
      { key: "next_step_date", label: "Next step date", value: (r) => r.next_step_date },
      { key: "close", label: "Target close", value: (r) => r.target_close_date },
      { key: "lang", label: "Language", value: (r) => r.language },
    ];
  }, [accounts]);

  const rows = acc ? opps.filter((o) => o.account_id === acc) : opps;
  return (
    <>
      <PageHeader title="Opportunities" action={<Link to="/opportunities/edit" search={{}} className="crm-btn-primary">+ New opportunity</Link>} />
      <DataTable rows={rows} columns={columns} onRowClick={(r) => nav({ to: "/opportunities/edit", search: { id: r.id } })}
        toolbar={
          <select className="crm-input max-w-xs" aria-label="Filter by account" value={acc} onChange={(e) => setAcc(e.target.value)}>
            <option value="">All accounts</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        } />
    </>
  );
}

export function OppEdit({ id }: { id?: string }) {
  const accounts = useStore((s) => s.accounts);
  const existing = useStore((s) => s.opportunities.find((o) => o.id === id));
  const nav = useNavigate();
  const back = () => nav({ to: "/opportunities" });

  const fields: Field[] = [
    { name: "account_id", label: "Account", type: "select", required: true, options: accounts.map((a) => ({ value: a.id, label: a.name })) },
    { name: "stage_id", label: "Stage", type: "select", required: true, options: stages.map((s) => ({ value: s.id, label: `${s.name} (${Math.round(s.probability * 100)}%)` })) },
    { name: "contact_name", label: "Contact name" },
    { name: "contact_title", label: "Contact title" },
    { name: "amount_usd", label: "Amount (USD)", type: "number" },
    { name: "language", label: "Language", type: "select", options: LANGUAGES.map((l) => ({ value: l, label: l })) },
    { name: "next_step", label: "Next step" },
    { name: "next_step_date", label: "Next step date", type: "date" },
    { name: "last_activity_date", label: "Last activity date", type: "date" },
    { name: "target_close_date", label: "Target close date", type: "date" },
    { name: "competitors", label: "Competitors" },
    { name: "internal_champion", label: "Internal champion" },
    { name: "economic_buyer", label: "Economic buyer" },
    { name: "notes", label: "Notes", type: "textarea" },
  ];

  return (
    <>
      <PageHeader title={existing ? "Edit opportunity" : "New opportunity"} />
      <EntityForm key={id ?? "new"} fields={fields} initial={existing ?? {}} onCancel={back}
        onSubmit={(v) => { upsert("opportunities", { ...(v as Opportunity), id: existing?.id ?? newId() }); back(); }} />
    </>
  );
}

/* ---------- Activities ---------- */

export function ActList() {
  const acts = useStore((s) => s.activities);
  const accounts = useStore((s) => s.accounts);
  const opps = useStore((s) => s.opportunities);
  const [acc, setAcc] = useState("");
  const nav = useNavigate();

  const columns: Column<Activity>[] = useMemo(() => {
    const accName = (id: string) => accounts.find((a) => a.id === id)?.name ?? "";
    const opp = (id: string | null) => { const o = opps.find((x) => x.id === id); return o ? `${o.contact_name} – ${o.next_step}` : ""; };
    return [
      { key: "date", label: "Date", value: (r) => r.date },
      { key: "account", label: "Account", value: (r) => accName(r.account_id) },
      { key: "opp", label: "Opportunity", value: (r) => opp(r.opportunity_id) },
      { key: "type", label: "Type", value: (r) => r.type },
      { key: "result", label: "Result", value: (r) => r.result },
      { key: "summary", label: "Summary", value: (r) => r.summary },
    ];
  }, [accounts, opps]);

  const rows = acc ? acts.filter((a) => a.account_id === acc) : acts;
  return (
    <>
      <PageHeader title="Activities" action={<Link to="/activities/edit" search={{}} className="crm-btn-primary">+ Log activity</Link>} />
      <DataTable rows={rows} columns={columns} onRowClick={(r) => nav({ to: "/activities/edit", search: { id: r.id } })}
        toolbar={
          <select className="crm-input max-w-xs" aria-label="Filter by account" value={acc} onChange={(e) => setAcc(e.target.value)}>
            <option value="">All accounts</option>
            {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        } />
    </>
  );
}

export function ActEdit({ id }: { id?: string }) {
  const accounts = useStore((s) => s.accounts);
  const opps = useStore((s) => s.opportunities);
  const existing = useStore((s) => s.activities.find((a) => a.id === id));
  const nav = useNavigate();
  const back = () => nav({ to: "/activities" });
  const accName = (aid: string) => accounts.find((a) => a.id === aid)?.name ?? "";

  const fields: Field[] = [
    { name: "account_id", label: "Account", type: "select", required: true, options: accounts.map((a) => ({ value: a.id, label: a.name })) },
    { name: "opportunity_id", label: "Opportunity (optional)", type: "select", options: opps.map((o) => ({ value: o.id, label: `${accName(o.account_id)} – ${o.contact_name}` })) },
    { name: "type", label: "Type", type: "select", required: true, options: ACTIVITY_TYPES.map((t) => ({ value: t, label: t })) },
    { name: "date", label: "Date", type: "date", required: true },
    { name: "result", label: "Result", type: "select", options: ACTIVITY_RESULTS.map((t) => ({ value: t, label: t })) },
    { name: "summary", label: "Summary / notes", type: "textarea" },
  ];

  return (
    <>
      <PageHeader title={existing ? "Edit activity" : "Log activity"} />
      <EntityForm key={id ?? "new"} fields={fields} initial={existing ?? { date: new Date().toISOString().slice(0, 10) }} onCancel={back}
        onSubmit={(v) => {
          const a = v as Activity;
          upsert("activities", { ...a, opportunity_id: a.opportunity_id || null, id: existing?.id ?? newId() });
          back();
        }} />
    </>
  );
}
