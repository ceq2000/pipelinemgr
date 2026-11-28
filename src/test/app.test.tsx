import { render, screen } from "@testing-library/react";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";
import { makeRouter } from "@/router";
import { resetDemoData } from "@/lib/store";

function renderAt(path: string) {
  resetDemoData();
  const router = makeRouter(createMemoryHistory({ initialEntries: [path] }));
  return render(<RouterProvider router={router} />);
}

describe("PipelineMgr", () => {
  it("shows pipeline totals on the overview", async () => {
    renderAt("/");
    expect(await screen.findByText("Pipeline overview")).toBeInTheDocument();
    // open deals: 45k + 60k + 25k + 38k + 72k
    expect(screen.getByText("$240,000")).toBeInTheDocument();
  });

  it("lists fictional accounts", async () => {
    renderAt("/accounts");
    expect(await screen.findByText("Northwind Logistics")).toBeInTheDocument();
  });

  it("opens an opportunity for editing", async () => {
    renderAt("/opportunities/edit?id=o5");
    expect(await screen.findByText("Edit opportunity")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Legal review of MSA")).toBeInTheDocument();
  });
});
