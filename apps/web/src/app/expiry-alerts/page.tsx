"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
} from "lucide-react";

const API = "http://localhost:3000";
const HOUSEHOLD_ID = "cmx81phj10000vcnslgjlo3xb";

type Alert = {
  id: string;
  itemName: string;
  category: string | null;
  quantity: number;
  unit: string;
  expiryAt: string;
  daysLeft: number;
  status: "EXPIRED" | "CRITICAL" | "WARNING" | "SAFE";
};

export default function ExpiryAlertsPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/expiry-alerts?householdId=${HOUSEHOLD_ID}`
      );

      if (!response.ok) throw new Error("Unable to load expiry alerts.");

      const data = await response.json();
      setAlerts(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const expired = alerts.filter((a) => a.status === "EXPIRED");
  const critical = alerts.filter((a) => a.status === "CRITICAL");
  const warning = alerts.filter((a) => a.status === "WARNING");
  const safe = alerts.filter((a) => a.status === "SAFE");

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getStatus(status: Alert["status"]) {
    const styles = {
      EXPIRED: "bg-red-100 text-red-700",
      CRITICAL: "bg-orange-100 text-orange-700",
      WARNING: "bg-amber-100 text-amber-700",
      SAFE: "bg-green-100 text-green-700",
    };

    return styles[status];
  }

  function getTimeText(alert: Alert) {
    if (alert.daysLeft < 0) {
      return `Expired ${Math.abs(alert.daysLeft)} day(s) ago`;
    }
    if (alert.daysLeft === 0) return "Expires today";
    if (alert.daysLeft === 1) return "Expires tomorrow";
    return `${alert.daysLeft} days remaining`;
  }

  return (
    <main className="min-h-screen bg-[#f5f8f4] px-5 py-8 text-[#20352a] md:px-10">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#63816d] transition hover:text-[#176b43]"
        >
          <ArrowLeft size={17} /> Back to Dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-[#32845a]">
              Freshly · Pantry protection
            </p>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Expiry Alerts
            </h1>
            <p className="mt-3 text-[#718276]">
              Keep track of your food and reduce unnecessary waste.
            </p>
          </div>

          <button
            onClick={loadAlerts}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#dce8dc] bg-white px-4 py-3 text-sm font-bold text-[#32764b] shadow-sm transition hover:bg-[#edf6ee] disabled:opacity-50"
          >
            <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Expired",
              count: expired.length,
              icon: AlertTriangle,
              color: "text-red-600",
              bg: "bg-red-50",
            },
            {
              label: "Critical · 3 days",
              count: critical.length,
              icon: AlertTriangle,
              color: "text-orange-600",
              bg: "bg-orange-50",
            },
            {
              label: "Warning · 7 days",
              count: warning.length,
              icon: Clock,
              color: "text-amber-600",
              bg: "bg-amber-50",
            },
            {
              label: "Safe products",
              count: safe.length,
              icon: CheckCircle2,
              color: "text-green-600",
              bg: "bg-green-50",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="rounded-2xl border border-[#e5ece4] bg-white p-5 shadow-sm"
              >
                <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${card.bg} ${card.color}`}>
                  <Icon size={22} />
                </div>
                <p className="text-sm font-medium text-[#78877c]">
                  {card.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold">{card.count}</p>
              </div>
            );
          })}
        </section>

        <section className="mb-8 rounded-3xl border border-[#e5ece4] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Expiry overview</h2>
              <p className="mt-1 text-sm text-[#829087]">
                Inventory grouped by expiry urgency
              </p>
            </div>
            <Package size={24} className="text-[#39845a]" />
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-[#edf1ec]">
            <div className="flex h-full w-full">
              {alerts.length > 0 && (
                <>
                  <div
                    className="bg-red-500"
                    style={{ width: `${(expired.length / alerts.length) * 100}%` }}
                  />
                  <div
                    className="bg-orange-500"
                    style={{ width: `${(critical.length / alerts.length) * 100}%` }}
                  />
                  <div
                    className="bg-amber-400"
                    style={{ width: `${(warning.length / alerts.length) * 100}%` }}
                  />
                  <div
                    className="bg-green-500"
                    style={{ width: `${(safe.length / alerts.length) * 100}%` }}
                  />
                </>
              )}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[#78877c]">
            <span>● Expired: {expired.length}</span>
            <span>● Critical: {critical.length}</span>
            <span>● Warning: {warning.length}</span>
            <span>● Safe: {safe.length}</span>
          </div>
        </section>

        <section className="overflow-hidden rounded-3xl border border-[#e5ece4] bg-white shadow-sm">
          <div className="border-b border-[#edf1ec] px-6 py-5 md:px-8">
            <h2 className="text-xl font-bold">All expiry records</h2>
            <p className="mt-1 text-sm text-[#829087]">
              {alerts.length} product(s) with an expiry date
            </p>
          </div>

          {loading ? (
            <p className="p-12 text-center text-[#718276]">
              Loading expiry information...
            </p>
          ) : error ? (
            <div className="p-10 text-center">
              <p className="mb-4 text-sm text-red-600">{error}</p>
              <button
                onClick={loadAlerts}
                className="rounded-xl bg-[#23794a] px-5 py-2.5 text-sm font-bold text-white"
              >
                Try again
              </button>
            </div>
          ) : alerts.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <CheckCircle2 className="mx-auto mb-4 text-[#39845a]" size={40} />
              <h3 className="text-lg font-bold">No expiry records found</h3>
              <p className="mt-2 text-sm text-[#829087]">
                Products with expiry dates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#edf1ec]">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="flex flex-wrap items-center gap-4 px-6 py-5 transition hover:bg-[#fbfdfb] md:px-8"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#edf5ee] text-[#39845a]">
                    <Package size={23} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3 className="font-bold">{alert.itemName}</h3>
                    <p className="mt-1 text-sm text-[#829087]">
                      {alert.category || "Uncategorized"} · {alert.quantity} {alert.unit}
                    </p>
                  </div>

                  <div className="min-w-[115px]">
                    <p className="text-xs text-[#98a49a]">Expiry date</p>
                    <p className="mt-1 text-sm font-semibold">{formatDate(alert.expiryAt)}</p>
                  </div>

                  <div className="flex min-w-[145px] flex-col items-start gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatus(alert.status)}`}>
                      {alert.status}
                    </span>
                    <span className="text-xs text-[#829087]">
                      {getTimeText(alert)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <p className="mt-6 text-center text-xs text-[#91a095]">
          Expiry information is retrieved directly from your household inventory.
        </p>
      </div>
    </main>
  );
}
