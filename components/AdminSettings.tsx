"use client";
import React, { useEffect, useState } from "react";
import { settings as defaultSettings, seed } from "@/lib/data";
import Header from "./Header";
import Footer from "./Footer";
import MobileBottomNav from "./MobileBottomNav";
import Modal from "./Modal";

export default function AdminSettings() {
  const [siteTitle, setSiteTitle] = useState(defaultSettings.siteTitle);
  const [brandColor, setBrandColor] = useState(defaultSettings.brandColor);
  const [background, setBackground] = useState(defaultSettings.background);
  const [defaultCurrency, setDefaultCurrency] = useState(defaultSettings.defaultCurrency);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [books, setBooks] = useState(seed.books);
  const [users, setUsers] = useState(seed.users);
  const [transactions, setTransactions] = useState(seed.transactions);
  const [activeUser] = useState(seed.users[0]); // Get the first user as the active user

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("ebm:settings") || "null");
      if (stored) {
        setSiteTitle(stored.siteTitle || siteTitle);
        setBrandColor(stored.brandColor || brandColor);
        setBackground(stored.background || background);
        setDefaultCurrency(stored.defaultCurrency || defaultCurrency);
      }
      // Load actual data from localStorage if available
      const storedBooks = JSON.parse(localStorage.getItem("ebm:books") || "null");
      const storedTxns = JSON.parse(localStorage.getItem("ebm:txns") || "null");
      if (storedBooks) setBooks(storedBooks);
      if (storedTxns) setTransactions(storedTxns);
    } catch {}
  }, []);

  const saveSettings = () => {
    const s = { siteTitle, brandColor, background, defaultCurrency };
    localStorage.setItem("ebm:settings", JSON.stringify(s));
    document.documentElement.style.setProperty("--brand", brandColor);
    document.documentElement.style.setProperty("--bg", background);
    alert("Settings saved successfully!");
  };

  const resetSettings = () => {
    setSiteTitle(defaultSettings.siteTitle);
    setBrandColor(defaultSettings.brandColor);
    setBackground(defaultSettings.background);
    setDefaultCurrency(defaultSettings.defaultCurrency);
  };

  const clearAllData = () => {
    if (confirm("Are you sure you want to clear all data? This cannot be undone.")) {
      localStorage.clear();
      alert("All data cleared. Page will reload.");
      window.location.reload();
    }
  };

  const stats = {
    totalBooks: books.length,
    totalUsers: users.length,
    totalTransactions: transactions.length,
    totalIncome: transactions.filter(t => t.type === "income").reduce((sum, t) => sum + t.amount, 0),
    totalExpenses: transactions.filter(t => t.type === "expense").reduce((sum, t) => sum + t.amount, 0)
  };

  const mobileNavItems = [
    {
      label: "Dashboard",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
        </svg>
      ),
      href: "/",
      active: false
    },
    {
      label: "Admin",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
        </svg>
      ),
      href: "/admin",
      active: true
    }
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header activePage="admin" userName={activeUser.name} onProfileClick={() => window.location.href = '/'} />
      
      <main className="flex-1 pb-20 md:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
          {/* Dashboard Header */}
          <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 md:text-3xl">Admin Dashboard</h1>
              <p className="mt-1 text-sm text-slate-600">Manage settings and monitor your expense tracking</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="btn-brand"
            >
              <svg className="mr-2 inline h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
              Settings
            </button>
          </div>

          {/* Stats Grid */}
          <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl bg-gradient-to-br from-bottle-green to-bottle-green-dark p-4 text-white shadow-lg">
              <div className="text-sm font-medium opacity-90">Books</div>
              <div className="mt-1 text-3xl font-bold">{stats.totalBooks}</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 p-4 text-white shadow-lg">
              <div className="text-sm font-medium opacity-90">Users</div>
              <div className="mt-1 text-3xl font-bold">{stats.totalUsers}</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-4 text-white shadow-lg">
              <div className="text-sm font-medium opacity-90">Transactions</div>
              <div className="mt-1 text-3xl font-bold">{stats.totalTransactions}</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-rose-500 to-rose-600 p-4 text-white shadow-lg">
              <div className="text-sm font-medium opacity-90">Income</div>
              <div className="mt-1 text-2xl font-bold">₱{stats.totalIncome}</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 p-4 text-white shadow-lg">
              <div className="text-sm font-medium opacity-90">Expenses</div>
              <div className="mt-1 text-2xl font-bold">₱{stats.totalExpenses}</div>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Recent Books */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Books</h2>
                <div className="space-y-3">
                  {books.slice(0, 5).map((book) => (
                    <div key={book.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
      <div>
                        <div className="font-medium text-slate-900">{book.name}</div>
                        <div className="text-xs text-slate-500 capitalize">{book.type} • {book.currency}</div>
                      </div>
                      <div className="text-xs text-slate-400">
                        {new Date(book.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Data Management */}
            <div className="space-y-6">
              {/* Data Control Card */}
              <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
                <h2 className="mb-4 text-lg font-semibold text-slate-900">Data Management</h2>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      localStorage.removeItem("ebm:books");
                      localStorage.removeItem("ebm:txns");
                      alert("Books and transactions cleared!");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Clear Books & Transactions
                  </button>
                  <button
                    onClick={clearAllData}
                    className="w-full rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700 hover:bg-rose-100 transition-colors"
                  >
                    Clear All Data
                  </button>
                </div>
              </div>

              {/* Quick Info */}
              <div className="rounded-2xl bg-slate-50 p-6 ring-1 ring-slate-200">
                <h3 className="mb-3 text-sm font-semibold text-slate-900">Quick Info</h3>
                <div className="space-y-2 text-sm text-slate-600">
                  <div className="flex justify-between">
                    <span>Balance:</span>
                    <span className="font-semibold text-slate-900">₱{stats.totalIncome - stats.totalExpenses}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Active Books:</span>
                    <span className="font-semibold text-slate-900">{books.filter(b => !b.archivedAt).length}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Transactions */}
          <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Recent Transactions</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-left text-slate-600">
                    <th className="pb-3">Type</th>
                    <th className="pb-3">Category</th>
                    <th className="pb-3">Amount</th>
                    <th className="pb-3">Date</th>
                  </tr>
                </thead>
                <tbody className="text-slate-700">
                  {transactions.slice(0, 10).map((txn) => (
                    <tr key={txn.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                          txn.type === 'income' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {txn.type}
                        </span>
                      </td>
                      <td className="py-3">{txn.category}</td>
                      <td className="py-3 font-medium">₱{txn.amount}</td>
                      <td className="py-3 text-slate-500">{new Date(txn.date).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
      </div>
        </div>
      </main>

      <Footer />
      <MobileBottomNav items={mobileNavItems} />

      {/* Settings Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Application Settings"
        size="lg"
      >
        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Site Title</label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus:border-bottle-green focus:outline-none focus:ring-2 focus:ring-bottle-green/20"
                value={siteTitle}
                onChange={(e) => setSiteTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Default Currency</label>
              <input
                type="text"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 focus:border-bottle-green focus:outline-none focus:ring-2 focus:ring-bottle-green/20"
                value={defaultCurrency}
                onChange={(e) => setDefaultCurrency(e.target.value.toUpperCase())}
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Brand Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  className="h-10 w-20 rounded-lg border border-slate-200"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                />
                <input
                  type="text"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm focus:border-bottle-green focus:outline-none focus:ring-2 focus:ring-bottle-green/20"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Background Color</label>
              <div className="flex gap-2">
                <input
                  type="color"
                  className="h-10 w-20 rounded-lg border border-slate-200"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                />
                <input
                  type="text"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm focus:border-bottle-green focus:outline-none focus:ring-2 focus:ring-bottle-green/20"
                  value={background}
                  onChange={(e) => setBackground(e.target.value)}
                />
              </div>
        </div>
      </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={saveSettings}
              className="btn-brand flex-1"
            >
              Save Settings
            </button>
            <button
              onClick={resetSettings}
              className="flex-1 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Reset
            </button>
            <button
              onClick={() => setIsModalOpen(false)}
              className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
