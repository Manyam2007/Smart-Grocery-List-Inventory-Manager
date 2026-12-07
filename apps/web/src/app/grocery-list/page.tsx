"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, ShoppingCart, CheckCircle2 } from "lucide-react";

const API = "http://localhost:3000";
const HOUSEHOLD_ID = "cmx81phj10000vcnslgjlo3xb";

type Entry = {
  id: string;
  customText: string | null;
  qty: number | null;
  unit: string | null;
  checked: boolean;
};

type GroceryList = {
  id: string;
  title: string;
  entries: Entry[];
};

const units = ["PIECE", "KG", "G", "L", "ML", "PACK"];

export default function GroceryListPage() {
  const [list, setList] = useState<GroceryList | null>(null);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState("PIECE");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadList = useCallback(async () => {
    try {
      setError("");
      const response = await fetch(
        `${API}/grocery-lists?householdId=${HOUSEHOLD_ID}`
      );
      if (!response.ok) throw new Error("Could not load grocery lists.");

      const lists: GroceryList[] = await response.json();

      if (lists.length > 0) {
        setList(lists[0]);
      } else {
        const createResponse = await fetch(`${API}/grocery-lists`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            householdId: HOUSEHOLD_ID,
            title: "Weekly Grocery List",
          }),
        });

        if (!createResponse.ok) throw new Error("Could not create a grocery list.");
        const created = await createResponse.json();
        setList({ ...created, entries: [] });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  async function addItem(e: React.FormEvent) {
    e.preventDefault();
    if (!list || !name.trim() || Number(qty) <= 0) return;

    setSaving(true);
    setError("");

    try {
      const response = await fetch(`${API}/grocery-lists/${list.id}/entries`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customText: name.trim(),
          qty: Number(qty),
          unit,
        }),
      });

      if (!response.ok) throw new Error("Could not add this item.");
      const entry = await response.json();

      setList((current) =>
        current ? { ...current, entries: [...current.entries, entry] } : current
      );
      setName("");
      setQty("1");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleItem(entry: Entry) {
    try {
      const response = await fetch(`${API}/grocery-lists/entries/${entry.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checked: !entry.checked }),
      });

      if (!response.ok) throw new Error("Could not update item.");

      setList((current) =>
        current
          ? {
              ...current,
              entries: current.entries.map((item) =>
                item.id === entry.id ? { ...item, checked: !entry.checked } : item
              ),
            }
          : current
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  }

  async function deleteItem(id: string) {
    try {
      const response = await fetch(`${API}/grocery-lists/entries/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Could not delete item.");

      setList((current) =>
        current
          ? { ...current, entries: current.entries.filter((item) => item.id !== id) }
          : current
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  const entries = list?.entries ?? [];
  const completed = entries.filter((item) => item.checked).length;
  const remaining = entries.length - completed;

  return (
    <main className="min-h-screen bg-[#f5f8f4] px-5 py-8 text-[#20352a] md:px-10">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#63816d] transition hover:text-[#176b43]"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-[#32845a]">
              Freshly · Shopping planner
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Grocery List
            </h1>
            <p className="mt-3 text-[#718276]">
              Plan your shopping and keep every essential in one place.
            </p>
          </div>
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#e1f1e5] text-[#25814d]">
            <ShoppingCart size={30} />
          </div>
        </div>

        <section className="mb-7 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e5ece4] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#78877c]">Total items</p>
            <p className="mt-2 text-3xl font-extrabold">{entries.length}</p>
          </div>
          <div className="rounded-2xl border border-[#e5ece4] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#78877c]">Remaining</p>
            <p className="mt-2 text-3xl font-extrabold text-[#d18b31]">{remaining}</p>
          </div>
          <div className="rounded-2xl border border-[#e5ece4] bg-white p-5 shadow-sm">
            <p className="text-sm text-[#78877c]">Purchased</p>
            <p className="mt-2 text-3xl font-extrabold text-[#25814d]">{completed}</p>
          </div>
        </section>

        <section className="mb-7 rounded-3xl border border-[#e5ece4] bg-white p-6 shadow-sm md:p-8">
          <h2 className="mb-5 text-xl font-bold">Add an item</h2>
          <form onSubmit={addItem} className="grid gap-3 md:grid-cols-[1fr_100px_130px_auto]">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="What do you need to buy?"
              className="min-w-0 rounded-xl border border-[#dce6dc] bg-[#fbfdfb] px-4 py-3 outline-none transition focus:border-[#3b9a62] focus:ring-2 focus:ring-[#3b9a62]/15"
              required
            />
            <input
              type="number"
              min="0.1"
              step="0.1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="rounded-xl border border-[#dce6dc] bg-[#fbfdfb] px-3 py-3 outline-none focus:border-[#3b9a62]"
              required
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="rounded-xl border border-[#dce6dc] bg-[#fbfdfb] px-3 py-3 outline-none focus:border-[#3b9a62]"
            >
              {units.map((value) => (
                <option key={value} value={value}>{value}</option>
              ))}
            </select>
            <button
              type="submit"
              disabled={saving || !list}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#23794a] px-5 py-3 font-bold text-white transition hover:bg-[#185e38] disabled:opacity-50"
            >
              <Plus size={18} /> {saving ? "Adding..." : "Add"}
            </button>
          </form>
        </section>

        <section className="overflow-hidden rounded-3xl border border-[#e5ece4] bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-[#edf1ec] px-6 py-5 md:px-8">
            <div>
              <h2 className="text-xl font-bold">{list?.title ?? "Your list"}</h2>
              <p className="mt-1 text-sm text-[#829087]">Your shopping checklist</p>
            </div>
            <span className="rounded-full bg-[#e8f4eb] px-3 py-1 text-xs font-bold text-[#23794a]">
              {remaining} left
            </span>
          </div>

          {loading ? (
            <p className="p-10 text-center text-[#718276]">Loading your grocery list...</p>
          ) : entries.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <ShoppingCart className="mx-auto mb-4 text-[#a6b9aa]" size={38} />
              <h3 className="text-lg font-bold">Your list is empty</h3>
              <p className="mt-2 text-sm text-[#829087]">Add your first grocery item above.</p>
            </div>
          ) : (
            <div className="divide-y divide-[#edf1ec]">
              {entries.map((entry) => (
                <div key={entry.id} className="flex items-center gap-4 px-6 py-5 transition hover:bg-[#fbfdfb] md:px-8">
                  <button
                    onClick={() => toggleItem(entry)}
                    aria-label={entry.checked ? "Mark as not purchased" : "Mark as purchased"}
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ${
                      entry.checked
                        ? "border-[#25814d] bg-[#25814d] text-white"
                        : "border-[#c7d5c9] hover:border-[#25814d]"
                    }`}
                  >
                    {entry.checked && <CheckCircle2 size={16} />}
                  </button>
                  <div className="min-w-0 flex-1">
                    <p className={`font-semibold ${entry.checked ? "text-[#9aa79c] line-through" : "text-[#263c2e]"}`}>
                      {entry.customText ?? "Inventory item"}
                    </p>
                    <p className="mt-1 text-sm text-[#829087]">
                      {entry.qty ?? 1} {entry.unit ?? "PIECE"}
                    </p>
                  </div>
                  <span className={`hidden rounded-full px-3 py-1 text-xs font-semibold sm:inline-block ${
                    entry.checked ? "bg-[#e8f4eb] text-[#25814d]" : "bg-[#fff5e5] text-[#b87924]"
                  }`}>
                    {entry.checked ? "Purchased" : "To buy"}
                  </span>
                  <button
                    onClick={() => deleteItem(entry.id)}
                    aria-label="Delete item"
                    className="rounded-lg p-2 text-[#a0aaa2] transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {error && (
          <p className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </p>
        )}

        <p className="mt-6 text-center text-xs text-[#91a095]">
          Your grocery changes are saved to your household database.
        </p>
      </div>
    </main>
  );
}
