import { useSyncExternalStore } from "react";

// Demo data store. All companies, people and figures below are fictional.
// State is kept in memory and mirrored to localStorage so edits survive a reload.
// Swap this module for real queries (Supabase, Postgres, a CRM API) in production.

export type Tier = "A" | "B" | "C";
export type Account = {
  id: string; rank: number; name: string; country: string; segment: string;
  tier: Tier; score: number; wave: string; evidence: string; sources: string;
  target_roles: string; suggested_angle: string; suggested_next_step: string;
};
export type Stage = { id: string; name: string; probability: number; closed?: boolean };
export type Opportunity = {
  id: string; account_id: string; stage_id: string; contact_name: string; contact_title: string;
  amount_usd: number; next_step: string; next_step_date: string; last_activity_date: string;
  target_close_date: string; competitors: string; internal_champion: string; economic_buyer: string;
  language: "Spanish" | "English"; notes: string;
};
export type Activity = {
  id: string; account_id: string; opportunity_id: string | null; type: string; date: string;
  summary: string; result: string;
};

export const ACTIVITY_TYPES = ["Call", "Email", "Meeting", "LinkedIn", "Other"];
export const ACTIVITY_RESULTS = [
  "Reached - interested", "Reached - not interested", "Voicemail", "No answer",
  "Rescheduled", "Advanced to next stage", "Other",
];
export const LANGUAGES = ["English", "Spanish"];
export const TIERS: Tier[] = ["A", "B", "C"];

export const stages: Stage[] = (
  [
    ["Prospecting", 0.1], ["Discovery", 0.2], ["Demo / Pilot", 0.4], ["Proposal", 0.6],
    ["Negotiation", 0.8], ["Closed Won", 1], ["Closed Lost", 0],
  ] as const
).map(([name, p], i) => ({ id: `s${i + 1}`, name, probability: p, closed: i >= 5 }));

type State = { accounts: Account[]; opportunities: Opportunity[]; activities: Activity[] };

// Seed dates are relative to today so the demo never goes stale.
const d = (offsetDays: number) => {
  const t = new Date(); t.setDate(t.getDate() + offsetDays);
  return t.toISOString().slice(0, 10);
};

const seed: State = {
  accounts: [
    { id: "a1", rank: 1, name: "Northwind Logistics", country: "Colombia", segment: "Logistics", tier: "A", score: 92, wave: "Wave 1", evidence: "Announced a 2026 warehouse automation program", sources: "LinkedIn, annual report", target_roles: "COO, Head of Operations", suggested_angle: "Automate order-to-cash handoffs", suggested_next_step: "Contact Head of Operations" },
    { id: "a2", rank: 2, name: "Altamira Foods", country: "Mexico", segment: "Consumer goods", tier: "A", score: 88, wave: "Wave 1", evidence: "Plant-floor digital transformation underway", sources: "Press", target_roles: "CIO, Director of Planning", suggested_angle: "Real-time production reporting", suggested_next_step: "Send case study" },
    { id: "a3", rank: 3, name: "Brightline Retail", country: "Chile", segment: "Retail", tier: "B", score: 74, wave: "Wave 2", evidence: "Opening 40 new stores this year", sources: "Job boards", target_roles: "VP Store Operations", suggested_angle: "Standardize store-opening checklists", suggested_next_step: "LinkedIn message" },
    { id: "a4", rank: 4, name: "Cobalt Telecom", country: "Peru", segment: "Telecom", tier: "B", score: 70, wave: "Wave 2", evidence: "Field-service backlog growing", sources: "Company website", target_roles: "Field Service Director", suggested_angle: "Automated ticket triage and dispatch", suggested_next_step: "Cold call" },
    { id: "a5", rank: 5, name: "Vertex Labs", country: "Argentina", segment: "Technology", tier: "C", score: 55, wave: "Wave 3", evidence: "Built internal tools in-house", sources: "LinkedIn", target_roles: "Engineering Manager", suggested_angle: "Replace brittle scripts with managed workflows", suggested_next_step: "Research further" },
    { id: "a6", rank: 6, name: "Harbor Health Group", country: "United States", segment: "Healthcare", tier: "A", score: 85, wave: "Wave 1", evidence: "New patient-intake compliance rules", sources: "Press, LinkedIn", target_roles: "COO, Patient Access Director", suggested_angle: "Audit-ready intake records", suggested_next_step: "Book discovery call" },
  ],
  opportunities: [
    { id: "o1", account_id: "a1", stage_id: "s3", contact_name: "Laura Gómez", contact_title: "Head of Operations", amount_usd: 45000, next_step: "Pilot with 50 users", next_step_date: d(13), last_activity_date: d(-7), target_close_date: d(49), competitors: "Legacy ERP add-on", internal_champion: "Laura Gómez", economic_buyer: "COO", language: "Spanish", notes: "Wants a 30-day pilot on one warehouse." },
    { id: "o2", account_id: "a2", stage_id: "s2", contact_name: "Diego Herrera", contact_title: "Director of Planning", amount_usd: 60000, next_step: "Second discovery meeting", next_step_date: d(-2), last_activity_date: d(-9), target_close_date: d(93), competitors: "Spreadsheets + BI tool", internal_champion: "", economic_buyer: "CIO", language: "Spanish", notes: "" },
    { id: "o3", account_id: "a3", stage_id: "s1", contact_name: "Sofía Rojas", contact_title: "VP Store Operations", amount_usd: 25000, next_step: "First contact", next_step_date: d(5), last_activity_date: d(-3), target_close_date: d(124), competitors: "", internal_champion: "", economic_buyer: "", language: "Spanish", notes: "" },
    { id: "o4", account_id: "a4", stage_id: "s4", contact_name: "Martín Vega", contact_title: "Field Service Director", amount_usd: 38000, next_step: "Send revised proposal", next_step_date: d(3), last_activity_date: d(-6), target_close_date: d(23), competitors: "Off-the-shelf helpdesk", internal_champion: "Martín Vega", economic_buyer: "CTO", language: "English", notes: "Asked for a volume discount." },
    { id: "o5", account_id: "a6", stage_id: "s5", contact_name: "Rachel Moore", contact_title: "Patient Access Director", amount_usd: 72000, next_step: "Legal review of MSA", next_step_date: d(8), last_activity_date: d(-2), target_close_date: d(21), competitors: "Incumbent EHR module", internal_champion: "Rachel Moore", economic_buyer: "COO", language: "English", notes: "Budget approved for Q4." },
    { id: "o6", account_id: "a2", stage_id: "s6", contact_name: "Diego Herrera", contact_title: "Director of Planning", amount_usd: 18000, next_step: "Kickoff call", next_step_date: d(3), last_activity_date: d(-20), target_close_date: d(-21), competitors: "", internal_champion: "Diego Herrera", economic_buyer: "CIO", language: "Spanish", notes: "Phase 1 (reporting) signed." },
    { id: "o7", account_id: "a5", stage_id: "s7", contact_name: "Tomás Ibarra", contact_title: "Engineering Manager", amount_usd: 15000, next_step: "Revisit next fiscal year", next_step_date: d(120), last_activity_date: d(-30), target_close_date: d(-28), competitors: "Build in-house", internal_champion: "", economic_buyer: "CTO", language: "English", notes: "Chose to build in-house." },
  ],
  activities: [
    { id: "x1", account_id: "a1", opportunity_id: "o1", type: "Meeting", date: d(-7), summary: "Platform demo with the operations team", result: "Advanced to next stage" },
    { id: "x2", account_id: "a2", opportunity_id: "o2", type: "Call", date: d(-9), summary: "Initial discovery", result: "Reached - interested" },
    { id: "x3", account_id: "a3", opportunity_id: null, type: "LinkedIn", date: d(-3), summary: "Connection request", result: "No answer" },
    { id: "x4", account_id: "a4", opportunity_id: "o4", type: "Email", date: d(-6), summary: "Sent proposal v1", result: "Rescheduled" },
    { id: "x5", account_id: "a5", opportunity_id: null, type: "Call", date: d(-8), summary: "Cold call", result: "Voicemail" },
    { id: "x6", account_id: "a6", opportunity_id: "o5", type: "Meeting", date: d(-2), summary: "Commercial terms walkthrough", result: "Advanced to next stage" },
  ],
};

const KEY = "pipelinemgr:v1";
function load(): State {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    if (raw) return JSON.parse(raw) as State;
  } catch { /* storage unavailable: fall back to seed */ }
  return structuredClone(seed);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
}

let state: State = load();
const listeners = new Set<() => void>();
const emit = () => { save(); listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export function useStore<T>(sel: (s: State) => T): T {
  return useSyncExternalStore(subscribe, () => sel(state), () => sel(state));
}

export function upsert<K extends keyof State>(key: K, item: State[K][number]) {
  const list = state[key] as { id: string }[];
  const exists = list.some((x) => x.id === item.id);
  const next = exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item];
  state = { ...state, [key]: next };
  emit();
}

export function resetDemoData() {
  state = structuredClone(seed);
  emit();
}

export const newId = () => Math.random().toString(36).slice(2, 10);
export const stageById = (id: string) => stages.find((s) => s.id === id);
