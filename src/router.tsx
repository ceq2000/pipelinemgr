import {
  Link, Outlet, createRootRoute, createRoute, createRouter, type RouterHistory,
} from "@tanstack/react-router";
import { Dashboard } from "@/components/Dashboard";
import { AccountEdit, AccountsList, ActEdit, ActList, OppEdit, OppList } from "@/routes/pages";
import { resetDemoData } from "@/lib/store";

type IdSearch = { id?: string };
const validateSearch = (s: Record<string, unknown>): IdSearch => ({ id: s["id"] ? String(s["id"]) : undefined });

const nav = [
  { to: "/", label: "Overview" },
  { to: "/accounts", label: "Accounts" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/activities", label: "Activities" },
] as const;

function Shell() {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="shrink-0 border-b bg-sidebar p-4 md:w-52 md:border-b-0 md:border-r">
        <div className="mb-4 flex items-center gap-2 font-semibold md:mb-6">
          <img src="/favicon.svg" alt="" className="h-6 w-6" /> PipelineMgr
        </div>
        <nav className="flex flex-wrap gap-1 md:flex-col">
          {nav.map((n) => (
            <Link key={n.to} to={n.to} className="rounded px-2 py-1.5 text-sm hover:bg-sidebar-accent"
              activeOptions={{ exact: n.to === "/" }}
              activeProps={{ className: "bg-sidebar-accent font-medium" }}>{n.label}</Link>
          ))}
        </nav>
        <div className="mt-6 hidden text-xs text-muted-foreground md:block">
          <p className="mb-2">Demo mode: all companies and people are fictional. Edits are saved in this browser only.</p>
          <button type="button" className="underline hover:no-underline" onClick={() => resetDemoData()}>Reset demo data</button>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-6">
        <Outlet />
      </main>
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto mt-20 max-w-md text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-2 text-sm text-muted-foreground">That page doesn't exist.</p>
      <Link to="/" className="crm-btn-primary mt-6">Go to overview</Link>
    </div>
  );
}

const root = createRootRoute({ component: Shell, notFoundComponent: NotFound });
const index = createRoute({ getParentRoute: () => root, path: "/", component: Dashboard });
const accounts = createRoute({ getParentRoute: () => root, path: "/accounts", component: AccountsList });
const accountEdit = createRoute({
  getParentRoute: () => root, path: "/accounts/edit", validateSearch,
  component: function C() { return <AccountEdit id={accountEdit.useSearch().id} />; },
});
const opps = createRoute({ getParentRoute: () => root, path: "/opportunities", component: OppList });
const oppEdit = createRoute({
  getParentRoute: () => root, path: "/opportunities/edit", validateSearch,
  component: function C() { return <OppEdit id={oppEdit.useSearch().id} />; },
});
const acts = createRoute({ getParentRoute: () => root, path: "/activities", component: ActList });
const actEdit = createRoute({
  getParentRoute: () => root, path: "/activities/edit", validateSearch,
  component: function C() { return <ActEdit id={actEdit.useSearch().id} />; },
});

const routeTree = root.addChildren([index, accounts, accountEdit, opps, oppEdit, acts, actEdit]);

export function makeRouter(history?: RouterHistory) {
  return createRouter({ routeTree, history, defaultPreload: "intent" });
}

declare module "@tanstack/react-router" {
  interface Register { router: ReturnType<typeof makeRouter> }
}
