"use client";

import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, ShoppingCart, Bell,
  BarChart3, Settings, Search, Plus, Leaf,
  AlertTriangle, Clock, ArrowUpRight, Menu
} from "lucide-react";

type InventoryItem = {
  id: string;
  qty: number;
  unit: string;
  expiryAt?: string | null;
  item: {
    name: string;
    category?: string | null;
  };
};

const householdId = "cmx81phj10000vcnslgjlo3xb";

export default function Home() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [qty, setQty] = useState("1");
  const [unit, setUnit] = useState("PIECE");
  const [category, setCategory] = useState("Other");
  const [expiryAt, setExpiryAt] = useState("");

  async function loadInventory() {
    try {
      const response = await fetch("http://localhost:3000/inventory");
      if (!response.ok) throw new Error("Could not load inventory");
      const data = await response.json();
      setItems(Array.isArray(data) ? data : data.value ?? []);
      setError("");
    } catch {
      setError("Unable to connect to the backend. Make sure your API server is running.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadInventory();
  }, []);

  async function addItem(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          qty: Number(qty),
          unit,
          householdId,
          category,
          expiryAt: expiryAt || undefined,
        }),
      });

      if (!response.ok) throw new Error("Could not add item");

      setName("");
      setQty("1");
      setExpiryAt("");
      setShowForm(false);
      await loadInventory();
    } catch {
      setError("Could not add item. Check that the backend is running and try again.");
    }
  }

  const expiringItems = items.filter((item) => {
    if (!item.expiryAt) return false;
    const days = (new Date(item.expiryAt).getTime() - Date.now()) / 86400000;
    return days >= 0 && days <= 7;
  });

  const totalQuantity = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <main className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Leaf size={23} /></div>
          <div><strong>Freshly</strong><span>SMART PANTRY</span></div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation">
          <a className="nav-item active" href="#"><LayoutDashboard size={19} /> Dashboard</a>
          <a className="nav-item" href="#inventory"><Package size={19} /> Inventory</a>
          <a className="nav-item" href="/grocery-list"><ShoppingCart size={19} /> Grocery List</a>
          <a className="nav-item" href="#alerts"><Bell size={19} /> Expiry Alerts</a>
          <a className="nav-item" href="#insights"><BarChart3 size={19} /> Insights</a>
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#settings"><Settings size={19} /> Settings</a>
          <div className="profile">
            <div className="avatar">MH</div>
            <div><strong>My Household</strong><span>Home account</span></div>
          </div>
        </div>
      </aside>

      <section className="main-content">
        <header className="topbar">
          <div className="mobile-brand"><Leaf size={22} /> Freshly</div>
          <div className="breadcrumb">Workspace <span>/</span> Dashboard</div>
          <div className="top-actions">
            <button className="icon-button" aria-label="Search"><Search size={19} /></button>
            <button className="icon-button notification" aria-label="Notifications"><Bell size={19} /></button>
            <div className="top-avatar">MH</div>
          </div>
        </header>

        <div className="content-area">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">FRIDAY, DECEMBER 4, 2026</p>
              <h1>Good morning! <span>??</span></h1>
              <p className="subtitle">Here's what's happening in your kitchen today.</p>
            </div>
            <button className="primary-button" onClick={() => setShowForm(!showForm)}>
              <Plus size={18} /> Add inventory
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}

          {showForm && (
            <form className="add-form" onSubmit={addItem}>
              <h3>Add an inventory item</h3>
              <div className="form-grid">
                <input required placeholder="Item name" value={name} onChange={(e) => setName(e.target.value)} />
                <input required type="number" min="0.01" step="any" placeholder="Quantity" value={qty} onChange={(e) => setQty(e.target.value)} />
                <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                  {["PIECE", "G", "GRAM", "KG", "ML", "L", "PACK"].map((u) => <option key={u} value={u}>{u}</option>)}
                </select>
                <select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {["Other", "Dairy", "Fruits", "Vegetables", "Grains", "Snacks", "Beverages"].map((c) => <option key={c}>{c}</option>)}
                </select>
                <input type="date" value={expiryAt} onChange={(e) => setExpiryAt(e.target.value)} />
              </div>
              <div className="form-actions">
                <button type="button" className="secondary-button" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="primary-button">Save item</button>
              </div>
            </form>
          )}

          <div className="section-heading">
            <div><h2>Overview</h2><p>Your pantry at a glance</p></div>
            <span className="live-label"><span /> LIVE DATA</span>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-top"><span>Total products</span><div className="stat-icon green"><Package size={20} /></div></div>
              <h2>{loading ? "—" : items.length}</h2>
              <p className="stat-note">Products in your pantry</p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Total quantity</span><div className="stat-icon blue"><ShoppingCart size={20} /></div></div>
              <h2>{loading ? "—" : totalQuantity}</h2>
              <p className="stat-note">Combined item quantities</p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Expiring soon</span><div className="stat-icon orange"><Clock size={20} /></div></div>
              <h2>{loading ? "—" : expiringItems.length}</h2>
              <p className="stat-note">Within the next 7 days</p>
            </div>
            <div className="stat-card">
              <div className="stat-top"><span>Grocery list</span><div className="stat-icon purple"><ShoppingCart size={20} /></div></div>
              <h2>—</h2>
              <p className="stat-note">Coming soon</p>
            </div>
          </div>

          <div className="section-heading inventory-heading" id="inventory">
            <div><h2>Pantry inventory</h2><p>Manage the items in your kitchen</p></div>
            <button className="text-button" onClick={loadInventory}>Refresh <ArrowUpRight size={16} /></button>
          </div>

          <div className="inventory-panel">
            <div className="table-toolbar">
              <strong>All products <span className="count">{items.length}</span></strong>
              <span className="table-caption">Connected to your inventory database</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>QUANTITY</th><th>EXPIRY DATE</th><th>STATUS</th></tr></thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} className="empty-state">Loading your pantry...</td></tr>
                  ) : items.length === 0 ? (
                    <tr><td colSpan={5} className="empty-state">Your pantry is empty. Add your first item!</td></tr>
                  ) : items.map((item) => {
                    const days = item.expiryAt ? Math.ceil((new Date(item.expiryAt).getTime() - Date.now()) / 86400000) : null;
                    const status = days === null ? "No expiry" : days < 0 ? "Expired" : days <= 7 ? "Expiring soon" : "Fresh";
                    return (
                      <tr key={item.id}>
                        <td><div className="product-cell"><div className="product-icon"><Package size={18} /></div><strong>{item.item?.name ?? "Unknown item"}</strong></div></td>
                        <td>{item.item?.category || "Other"}</td>
                        <td><strong>{item.qty} {item.unit}</strong></td>
                        <td>{item.expiryAt ? new Date(item.expiryAt).toLocaleDateString() : "—"}</td>
                        <td><span className={`status ${status === "Fresh" ? "fresh" : status === "Expired" ? "expired" : status === "Expiring soon" ? "warning" : "neutral"}`}>{status}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bottom-grid">
            <div className="info-card" id="alerts">
              <div className="info-title"><div className="stat-icon orange"><AlertTriangle size={19} /></div><h3>Expiry reminders</h3></div>
              {expiringItems.length === 0 ? <p className="muted">No items expiring within the next 7 days.</p> : expiringItems.map((item) => <p className="reminder-row" key={item.id}>{item.item.name} <span>{new Date(item.expiryAt!).toLocaleDateString()}</span></p>)}
            </div>
            <div className="info-card" id="insights">
              <div className="info-title"><div className="stat-icon green"><BarChart3 size={19} /></div><h3>Smart pantry insights</h3></div>
              <p className="muted">Your inventory is connected. Smart restock recommendations will be available in a future step.</p>
            </div>
          </div>

          <footer>© 2026 Freshly · Smart Grocery List & Inventory Manager</footer>
        </div>
      </section>
    </main>
  );
}



