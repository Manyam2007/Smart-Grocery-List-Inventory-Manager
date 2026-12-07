"use client";

import { useCallback, useEffect, useState } from "react";

const HOUSEHOLD_ID = "cmx81phj10000vcnslgjlo3xb";
const API = "http://localhost:3000";

type Suggestion = {
  itemId: string;
  itemName: string;
  category: string | null;
  availableQuantity: number;
  unit: string;
  suggestedQuantity: number;
  status: "OUT_OF_STOCK" | "LOW_STOCK";
};

export default function RestockPage() {
  const [items, setItems] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSuggestions = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/restock?householdId=${HOUSEHOLD_ID}`,
        { cache: "no-store" }
      );

      if (!response.ok) throw new Error("Could not load restock suggestions");

      setItems(await response.json());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSuggestions();
  }, [loadSuggestions]);

  const totalSuggested = items.reduce(
    (sum, item) => sum + item.suggestedQuantity,
    0
  );

  return (
    <main className="min-h-screen bg-slate-950 px-5 py-10 text-white md:px-10">
      <div className="mx-auto max-w-6xl">
        <a href="/" className="text-sm text-emerald-400 hover:text-emerald-300">
          ← Back to dashboard
        </a>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-400">
              Smart Grocery Manager
            </p>
            <h1 className="mt-2 text-4xl font-bold">Smart Restock</h1>
            <p className="mt-3 text-slate-400">
              Find low-stock items and see how much to replenish.
            </p>
          </div>

          <button
            onClick={loadSuggestions}
            className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-semibold hover:bg-slate-800"
          >
            ↻ Refresh suggestions
          </button>
        </div>

        <section className="mt-9 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Items to restock</p>
            <p className="mt-3 text-4xl font-bold">{items.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Out of stock</p>
            <p className="mt-3 text-4xl font-bold text-red-400">
              {items.filter((item) => item.status === "OUT_OF_STOCK").length}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <p className="text-sm text-slate-400">Suggested quantity total</p>
            <p className="mt-3 text-4xl font-bold text-emerald-400">
              {totalSuggested}
            </p>
          </div>
        </section>

        <section className="mt-8 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-6">
            <h2 className="text-xl font-bold">Restock recommendations</h2>
            <p className="mt-1 text-sm text-slate-400">
              Suggestions are based on current available inventory.
            </p>
          </div>

          {loading ? (
            <p className="py-10 text-center text-slate-400">Loading suggestions...</p>
          ) : error ? (
            <div className="rounded-xl bg-red-500/10 p-5 text-red-300">
              {error}
              <button onClick={loadSuggestions} className="ml-3 underline">
                Try again
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center">
              <p className="text-2xl">✓</p>
              <h3 className="mt-3 text-lg font-semibold">Inventory looks good!</h3>
              <p className="mt-2 text-sm text-slate-400">
                No items currently meet the low-stock threshold.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <article
                  key={item.itemId}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950 p-5"
                >
                  <div>
                    <h3 className="font-semibold">{item.itemName}</h3>
                    <p className="mt-1 text-sm text-slate-400">
                      {item.category || "Uncategorized"}
                    </p>
                    <p className="mt-2 text-sm">
                      Available:{" "}
                      <span className="font-semibold">
                        {item.availableQuantity} {item.unit}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      item.status === "OUT_OF_STOCK"
                        ? "bg-red-500/15 text-red-300"
                        : "bg-amber-500/15 text-amber-300"
                    }`}>
                      {item.status === "OUT_OF_STOCK" ? "OUT OF STOCK" : "LOW STOCK"}
                    </span>
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Suggested restock</p>
                      <p className="text-xl font-bold text-emerald-400">
                        {item.suggestedQuantity} {item.unit}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-slate-500">
          Recommendations use a basic stock threshold. They are not consumption-based forecasts.
        </p>
      </div>
    </main>
  );
}
