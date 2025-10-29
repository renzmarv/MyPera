"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { settings as defaultSettings, seed, categories as defaultCategories, bookMemberRoles, bookMemberStatus } from "@/lib/data";
import { currencyFmt, currencySymbol, fmtDate } from "@/lib/utils";
import { validateAmount, validateDate, sanitizeForDisplay } from "@/lib/validation";
import Header from "./Header";
import Footer from "./Footer";
import Card from "./Card";
import StatCard from "./StatCard";
import InitialsAvatar from "./InitialsAvatar";
import CategoryIcon from "./CategoryIcon";
import PhoneShell from "./PhoneShell";
import CreateBookModal from "./CreateBookModal";

type BookType = "personal" | "trip" | "project" | "business";

interface User { id: string; name: string; email: string; createdAt?: string; }
interface Book {
  id: string; name: string; type: BookType; currency: string; timezone: string;
  createdBy: string; createdAt: string; archivedAt?: string | null;
}
interface BookMember {
  bookId: string; userId: string; role: "owner" | "admin" | "editor" | "viewer"; 
  status: "active" | "invited"; createdAt: string;
}
interface Txn {
  id: string; bookId: string; type: "income" | "expense"; category: string; note?: string;
  amount: number; date: string; createdAt: string; createdBy: string;
}

function TransactionRow({ t, nameOf, ccy }: { t: Txn; nameOf: (id: string) => string; ccy: string }) {
  const category = defaultCategories.find(c => c.name === t.category) || defaultCategories[0];
  const bgColor = category.bgColor || "bg-slate-200";
  const textColor = category.textColor || "text-slate-700";
  const iconName = category.iconName || "archive-box";
  
  return (
    <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-soft hover:shadow-card transition-all duration-200">
      <div className="flex items-center gap-4">
        <div className={`grid h-12 w-12 place-items-center rounded-2xl ${bgColor} shadow-sm`}>
          <CategoryIcon iconName={iconName} className="text-white" />
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-900">{t.category}</div>
          <div className="text-xs text-slate-500">{t.note || fmtDate(t.date)}</div>
        </div>
      </div>
      <div className={`text-base font-bold ${t.type === "expense" ? "text-rose-500" : "text-emerald-500"}`}>
        {t.type === "expense" ? "-" : "+"}{currencyFmt(t.amount, ccy)}
      </div>
    </div>
  );
}

function ChartPanel({ data, title }: { data: any[]; title: string }) {
  return (
    <Card>
      <div className="mb-2 text-center text-sm font-semibold text-slate-700">{title}</div>
      <div className="h-48 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, left: -20, right: 10, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 10, fill: '#64748b' }} width={30} />
            <Tooltip cursor={{ fill: "#f8fafc" }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
            <Bar dataKey="Income" radius={[6, 6, 0, 0]} fill="#10b981" />
            <Bar dataKey="Expenses" radius={[6, 6, 0, 0]} fill="#f97316" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

function FilterBar({
  startDate, endDate, setStartDate, setEndDate, onPreset,
}: {
  startDate: string; endDate: string;
  setStartDate: (v: string) => void; setEndDate: (v: string) => void;
  onPreset: (p: "thisMonth" | "last7" | "thisYear" | "all") => void;
}) {
  const [activePreset, setActivePreset] = useState<string>("thisMonth");
  
  const handlePreset = (preset: "thisMonth" | "last7" | "thisYear" | "all") => {
    setActivePreset(preset);
    onPreset(preset);
  };
  
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-3">
        {/* Quick Filter Buttons */}
        <div className="flex flex-wrap gap-2">
          <button 
            onClick={()=>handlePreset("thisMonth")} 
            className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all ${
              activePreset === "thisMonth" 
                ? "bg-bottle-green text-white shadow-md" 
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            This month
          </button>
          <button 
            onClick={()=>handlePreset("last7")} 
            className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all ${
              activePreset === "last7" 
                ? "bg-bottle-green text-white shadow-md" 
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Last 7 days
          </button>
          <button 
            onClick={()=>handlePreset("thisYear")} 
            className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all ${
              activePreset === "thisYear" 
                ? "bg-bottle-green text-white shadow-md" 
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            This year
          </button>
          <button 
            onClick={()=>handlePreset("all")} 
            className={`px-4 py-2 rounded-2xl text-sm font-semibold transition-all ${
              activePreset === "all" 
                ? "bg-bottle-green text-white shadow-md" 
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            All
          </button>
          </div>
        
        {/* Date Range Inputs - Inline */}
        <div className="flex items-center gap-2 ml-auto">
          <input 
            type="date" 
            className="rounded-xl border-0 bg-slate-50 px-3 py-2 text-sm font-medium shadow-sm focus:bg-white focus:ring-2 focus:ring-bottle-green transition-all" 
            value={startDate} 
            onChange={(e)=>setStartDate(e.target.value)} 
            onClick={()=>setActivePreset("custom")}
          />
          <span className="text-slate-400">to</span>
          <input 
            type="date" 
            className="rounded-xl border-0 bg-slate-50 px-3 py-2 text-sm font-medium shadow-sm focus:bg-white focus:ring-2 focus:ring-bottle-green transition-all" 
            value={endDate} 
            onChange={(e)=>setEndDate(e.target.value)}
            onClick={()=>setActivePreset("custom")}
          />
        </div>
      </div>
    </Card>
  );
}

interface ExpenseAppProps {
  defaultView?: "overview" | "insights" | "add" | "profile";
}

export default function ExpenseApp({ defaultView = "overview" }: ExpenseAppProps = {}) {
  // settings
  const [siteTitle, setSiteTitle] = useState(defaultSettings.siteTitle);
  useEffect(() => {
    // load settings from localStorage if any
    try {
      const stored = JSON.parse(localStorage.getItem("ebm:settings") || "null");
      const s = stored || defaultSettings;
      if (s.siteTitle) setSiteTitle(s.siteTitle);
      if (s.brandColor) document.documentElement.style.setProperty("--brand", s.brandColor);
      if (s.background) document.documentElement.style.setProperty("--bg", s.background);
    } catch {}
  }, []);

  // users/books/txns with localStorage hydration
  const [activeUser, setActiveUser] = useState<User>(seed.users[0]);
  const [books, setBooks] = useState<Book[]>(seed.books as Book[]);
  const [bookMembers, setBookMembers] = useState<BookMember[]>(seed.bookMembers as BookMember[]);
  const [txns, setTxns] = useState<Txn[]>(seed.transactions as Txn[]);
  const [activeBookId, setActiveBookId] = useState<string>(seed.books[0].id);
  useEffect(() => {
    try {
      const b = JSON.parse(localStorage.getItem("ebm:books") || "null"); if (b) setBooks(b);
      const bm = JSON.parse(localStorage.getItem("ebm:bookMembers") || "null"); if (bm) setBookMembers(bm);
      const t = JSON.parse(localStorage.getItem("ebm:txns") || "null"); if (t) setTxns(t);
      const au = JSON.parse(localStorage.getItem("ebm:activeUser") || "null"); if (au) setActiveUser(au);
      const ab = localStorage.getItem("ebm:activeBookId"); if (ab) setActiveBookId(ab);
    } catch {}
  }, []);
  useEffect(() => { localStorage.setItem("ebm:books", JSON.stringify(books)); }, [books]);
  useEffect(() => { localStorage.setItem("ebm:bookMembers", JSON.stringify(bookMembers)); }, [bookMembers]);
  useEffect(() => { localStorage.setItem("ebm:txns", JSON.stringify(txns)); }, [txns]);
  useEffect(() => { localStorage.setItem("ebm:activeUser", JSON.stringify(activeUser)); }, [activeUser]);
  useEffect(() => { localStorage.setItem("ebm:activeBookId", activeBookId); }, [activeBookId]);

  const activeBook = books.find((b) => b.id === activeBookId)!;

  const [view, setView] = useState<"overview" | "insights" | "add" | "profile">(defaultView);
  const today = new Date(); const iso = (d: Date) => d.toISOString().slice(0, 10);
  const thisMonthStart = iso(new Date(today.getFullYear(), today.getMonth(), 1));
  const thisMonthEnd = iso(new Date(today.getFullYear(), today.getMonth() + 1, 0));
  const [startDate, setStartDate] = useState<string>(thisMonthStart);
  const [endDate, setEndDate] = useState<string>(thisMonthEnd);

  const handlePreset = (p: "thisMonth" | "last7" | "thisYear" | "all") => {
    if (p === "thisMonth") { setStartDate(thisMonthStart); setEndDate(thisMonthEnd); }
    else if (p === "last7") { const s = new Date(); s.setDate(s.getDate() - 6); setStartDate(iso(s)); setEndDate(iso(new Date())); }
    else if (p === "thisYear") { setStartDate(iso(new Date(today.getFullYear(), 0, 1))); setEndDate(iso(new Date(today.getFullYear(), 11, 31))); }
    else { const all = txns.filter(t=>t.bookId===activeBookId).map(t=>t.date); const min = all.length? all.reduce((a,b)=>a<b?a:b): thisMonthStart; const max = all.length? all.reduce((a,b)=>a>b?a:b): thisMonthEnd; setStartDate(min); setEndDate(max); }
  };

  const filteredTxns = useMemo(() =>
    txns.filter((t) => t.bookId === activeBookId && t.date >= startDate && t.date <= endDate),
  [txns, activeBookId, startDate, endDate]);

  const totals = useMemo(() => {
    const income = filteredTxns.filter(t=>t.type==="income").reduce((a,b)=>a+b.amount,0);
    const expenses = filteredTxns.filter(t=>t.type==="expense").reduce((a,b)=>a+b.amount,0);
    return { income, expenses, balance: income - expenses };
  }, [filteredTxns]);

  const chartData = useMemo(() => {
    const byDay = new Map<string, { income: number; expense: number }>();
    filteredTxns.forEach((t) => {
      const key = t.date.slice(5);
      const rec = byDay.get(key) || { income: 0, expense: 0 };
      if (t.type === "income") rec.income += t.amount; else rec.expense += t.amount;
      byDay.set(key, rec);
    });
    return Array.from(byDay.entries()).map(([d, v]) => ({ day: d, Income: v.income, Expenses: v.expense })).sort((a,b)=>a.day<b.day?-1:1);
  }, [filteredTxns]);

  const nameOf = (id: string) => (id === activeUser.id ? activeUser.name : "Unknown");

  // Add form state
  const [amount, setAmount] = useState<string>("");
  const [cat, setCat] = useState<string>(defaultCategories[0].name);
  const [note, setNote] = useState<string>("");
  const [txnDate, setTxnDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const [error, setError] = useState<string>("");
  const [newBookOpen, setNewBookOpen] = useState(false);

  // Filter categories based on transaction kind (expense vs income)
  const availableCategories = useMemo(() => {
    return defaultCategories.filter(c => c.kind === kind);
  }, [kind]);

  // Update selected category when kind changes
  useEffect(() => {
    if (availableCategories.length > 0 && !availableCategories.find(c => c.name === cat)) {
      setCat(availableCategories[0].name);
    }
  }, [kind, availableCategories, cat]);

  const addTxn = () => {
    // Validate inputs
    const amountValidation = validateAmount(amount);
    if (!amountValidation.isValid) {
      setError(amountValidation.error || 'Invalid amount');
      return;
    }

    const dateValidation = validateDate(txnDate);
    if (!dateValidation.isValid) {
      setError(dateValidation.error || 'Invalid date');
      return;
    }

    // Clear any previous errors
    setError("");

    const val = parseFloat(amount);
    
    // Sanitize note before storing
    const sanitizedNote = note ? sanitizeForDisplay(note) : '';
    
    const t: Txn = {
      id: Math.random().toString(36).slice(2),
      bookId: activeBookId, 
      type: kind, 
      category: cat, 
      note: sanitizedNote, 
      amount: val,
      date: txnDate, 
      createdAt: new Date().toISOString(), 
      createdBy: activeUser.id
    };
    
    setTxns(prev => [t, ...prev]); 
    setAmount(""); 
    setNote(""); 
    setError("");
    setView("overview");
  };

  const createBook = (b: Omit<Book, "id" | "createdAt" | "createdBy">) => {
    const id = Math.random().toString(36).slice(2);
    const newBook: Book = { ...b, id, createdAt: new Date().toISOString(), createdBy: activeUser.id };
    setBooks(prev => [...prev, newBook]); 
    setActiveBookId(id);
    // Add creator as owner member
    setBookMembers(prev => [...prev, {
      bookId: id,
      userId: activeUser.id,
      role: bookMemberRoles.OWNER,
      status: bookMemberStatus.ACTIVE,
      createdAt: new Date().toISOString()
    }]);
  };

  function AddForm() {
    return (
      <div>
        <div className="mb-6 text-center text-lg font-semibold text-slate-800">Add {kind === "expense" ? "Expenses" : "Income"}</div>
        
        {/* Amount Input - Editable Large Display */}
        <div className="mb-4 rounded-2xl bg-gradient-to-br from-blue-50 to-purple-50 p-6 md:p-8 shadow-soft text-center">
          <div className="inline-flex items-center gap-0.5 mx-auto">
            <span className="text-4xl md:text-5xl font-bold text-bottle-green">
              {currencySymbol(activeBook.currency)}
            </span>
            <input
              type="text"
              inputMode="decimal"
              placeholder="0"
              className="text-4xl md:text-5xl font-bold text-bottle-green border-0 bg-transparent focus:outline-none focus:ring-0 placeholder:text-bottle-green caret-transparent text-left max-w-[200px] md:max-w-none"
              value={amount ? amount.replace(/\B(?=(\d{3})+(?!\d))/g, ',') : ''}
              onChange={(e) => {
                const value = e.target.value.replace(/,/g, '');
                setAmount(value);
              }}
              autoFocus
            />
          </div>
          <div className="mt-4 text-xs text-slate-500">Saving to {activeBook.name}</div>
        </div>
        <div className="mb-6 flex items-center justify-center gap-3">
          <button onClick={()=>setKind("expense")} className={`rounded-2xl px-4 md:px-5 py-2 md:py-2.5 text-sm font-semibold transition-all ${kind==="expense"?"bg-gradient-to-r from-pink-400 to-rose-400 text-white shadow-md":"bg-slate-100 text-slate-600"}`}>Expense</button>
          <button onClick={()=>setKind("income")} className={`rounded-2xl px-4 md:px-5 py-2 md:py-2.5 text-sm font-semibold transition-all ${kind==="income"?"bg-gradient-to-r from-emerald-400 to-teal-400 text-white shadow-md":"bg-slate-100 text-slate-600"}`}>Income</button>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 md:gap-3 rounded-2xl bg-slate-50 p-3 md:p-4 shadow-sm">
            <div className="grid h-9 w-9 md:h-10 md:w-10 place-items-center rounded-xl bg-white shadow-sm flex-shrink-0">
              <svg className="h-4 w-4 md:h-5 md:w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </div>
            <select className="flex-1 rounded-xl border-0 bg-white px-2 md:px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" value={cat} onChange={(e)=>setCat(e.target.value)}>
              {availableCategories.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2 md:gap-3 rounded-2xl bg-slate-50 p-3 md:p-4 shadow-sm">
            <div className="grid h-9 w-9 md:h-10 md:w-10 place-items-center rounded-xl bg-white shadow-sm flex-shrink-0">
              <svg className="h-4 w-4 md:h-5 md:w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <input className="flex-1 rounded-xl border-0 bg-white px-2 md:px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" placeholder="Optional note" value={note} onChange={(e)=>setNote(e.target.value)} />
          </div>
          <div className="flex items-center gap-2 md:gap-3 rounded-2xl bg-slate-50 p-3 md:p-4 shadow-sm">
            <div className="grid h-9 w-9 md:h-10 md:w-10 place-items-center rounded-xl bg-white shadow-sm flex-shrink-0">
              <svg className="h-4 w-4 md:h-5 md:w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <input type="date" className="flex-1 rounded-xl border-0 bg-white px-2 md:px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" value={txnDate} onChange={(e)=>setTxnDate(e.target.value)} />
          </div>
        </div>
        {error && (
          <div className="mt-4 rounded-lg bg-red-50 border border-red-200 p-3">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}
        <div className="mt-6 md:mt-8">
          <button onClick={addTxn} className="w-full rounded-2xl bg-bottle-green px-6 py-3 md:py-4 text-sm font-bold text-white shadow-lg hover:shadow-xl transition-all duration-200">
            SAVE
          </button>
        </div>
      </div>
    );
  }


  function ProfileForm() {
    const [name, setName] = useState(activeUser.name);
    const [email, setEmail] = useState(activeUser.email);
    const [isEditing, setIsEditing] = useState(false);

    const handleSave = () => {
      setActiveUser({ ...activeUser, name, email });
      setIsEditing(false);
    };

    const handleCancel = () => {
      setName(activeUser.name);
      setEmail(activeUser.email);
      setIsEditing(false);
    };

    return (
      <div className="space-y-6">
        <Card>
          <div className="flex items-center gap-4 mb-6">
            <InitialsAvatar name={activeUser.name} size={64} />
            <div className="flex-1">
              <div className="text-sm text-slate-500 mb-1">Account</div>
              <div className="text-2xl font-semibold text-slate-900">{activeUser.name}</div>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="rounded-2xl bg-bottle-green px-4 py-2 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
              >
                Edit Profile
              </button>
            )}
          </div>
        </Card>

        <Card>
          <div className="mb-4 text-lg font-semibold text-slate-800">Profile Information</div>
          <div className="space-y-4">
            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">Full Name</label>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 shadow-sm">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  className="flex-1 rounded-xl border-0 bg-white px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green disabled:bg-slate-100 disabled:cursor-not-allowed"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">Email</label>
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-4 shadow-sm">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm">
                  <svg className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  className="flex-1 rounded-xl border-0 bg-white px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green disabled:bg-slate-100 disabled:cursor-not-allowed"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!isEditing}
                />
              </div>
            </div>
          </div>

          {isEditing && (
            <div className="mt-6 flex gap-3">
              <button
                onClick={handleCancel}
                className="flex-1 rounded-2xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-all"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="flex-1 rounded-2xl bg-bottle-green px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
              >
                Save Changes
              </button>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-4 text-lg font-semibold text-slate-800">Account Statistics</div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-gradient-to-br from-blue-50 to-purple-50 p-4">
              <div className="text-sm text-slate-600 mb-1">Total Books</div>
              <div className="text-2xl font-bold text-bottle-green">{books.length}</div>
            </div>
            <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-teal-50 p-4">
              <div className="text-sm text-slate-600 mb-1">Total Transactions</div>
              <div className="text-2xl font-bold text-emerald-600">{txns.length}</div>
            </div>
          </div>
        </Card>
      </div>
    );
  }


  const mobileNavItems = [
    {
      label: "Overview",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
          <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
        </svg>
      ),
      onClick: () => setView("overview"),
      active: view === 'overview'
    },
    {
      label: "Insights",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>
        </svg>
      ),
      onClick: () => setView("insights"),
      active: view === 'insights'
    },
    {
      label: "Add",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10"/><path d="M12 8v8M8 12h8"/>
        </svg>
      ),
      onClick: () => setView("add"),
      active: view === 'add'
    },
    {
      label: "Books",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>
        </svg>
      ),
      href: "/books"
    },
    {
      label: "Profile",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
        </svg>
      ),
      onClick: () => setView("profile"),
      active: view === 'profile'
    }
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header activePage="home" showNavigation={false} onProfileClick={() => setView("profile")} />
      
      <main className="flex-1 pb-20 md:pb-0">
        {/* Desktop: Book switcher and controls */}
        <div className="hidden md:block">
          <div className="mx-auto w-full px-4 py-4 md:max-w-7xl md:p-8">
            <div className="mb-4 flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 shadow-soft relative">
                  <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                  </svg>
                  <select 
                    className="text-sm font-semibold text-slate-900 bg-transparent border-0 focus:outline-none focus:ring-0 cursor-pointer appearance-none pr-8" 
                    value={activeBookId} 
                    onChange={(e)=>setActiveBookId(e.target.value)}
                  >
                    {books.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                  <svg className="absolute right-3 h-4 w-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                <button 
                  className="rounded-2xl bg-bottle-green px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all" 
                  onClick={()=>setNewBookOpen(true)}
                >
                  + New Book
                </button>
              </div>

              {/* Desktop view switcher */}
              <div className="flex items-center gap-6">
                <div className="overflow-hidden rounded-full bg-white p-1.5 text-sm ring-1 ring-slate-200">
                  <button onClick={() => setView("overview")} className={`px-5 py-2 capitalize rounded-full ${view === "overview" ? "bg-slate-100" : "text-slate-600"}`}>Overview</button>
                  <button onClick={() => setView("insights")} className={`px-5 py-2 capitalize rounded-full ${view === "insights" ? "bg-slate-100" : "text-slate-600"}`}>Insights</button>
                  <button onClick={() => setView("add")} className={`px-5 py-2 capitalize rounded-full ${view === "add" ? "bg-slate-100" : "text-slate-600"}`}>Add</button>
                  <a href="/books" className={`px-5 py-2 capitalize rounded-full ${view === "profile" ? "bg-slate-100" : "text-slate-600"}`}>Books</a>
                  <button onClick={() => setView("profile")} className={`px-5 py-2 capitalize rounded-full ${view === "profile" ? "bg-slate-100" : "text-slate-600"}`}>Profile</button>
                </div>
              </div>
            </div>
          </div>
        </div>

      {/* MOBILE: phone-like experience */}
      <div className="md:hidden max-w-md mx-auto">
        <PhoneShell>
        {view === "overview" && (
          <div>
            <FilterBar startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} onPreset={handlePreset} />
            <div className="mt-3">
              <StatCard title={`Total Balance — ${activeBook.name}`} main={currencyFmt(totals.balance, activeBook.currency)}
                leftLabel="Income" leftValue={currencyFmt(totals.income, activeBook.currency)} rightLabel="Expenses" rightValue={currencyFmt(totals.expenses, activeBook.currency)} />
            </div>
            <div className="mt-6 text-sm font-semibold text-slate-800">Recent Transactions</div>
            <div className="mt-2 space-y-3">
              {filteredTxns.slice(0,6).map((t) => <TransactionRow key={t.id} t={t} nameOf={nameOf} ccy={activeBook.currency} />)}
            </div>
          </div>
        )}

        {view === "insights" && (
          <div>
            <FilterBar startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} onPreset={handlePreset} />
            <div className="mt-3">
              <div className="mb-3 text-base font-semibold text-slate-900">Transactions</div>
              <ChartPanel data={chartData} title="By Day" />
            </div>
            <div className="mt-4 space-y-3">
              {filteredTxns.slice(0,4).map((t) => <TransactionRow key={t.id} t={t} nameOf={nameOf} ccy={activeBook.currency} />)}
            </div>
          </div>
        )}

        {view === "add" && (<AddForm />)}

        {view === "profile" && (<ProfileForm />)}
        </PhoneShell>
      </div>

      {/* DESKTOP */}
      <div className="hidden w-full md:block">
        <div className="mx-auto w-full px-4 py-4 md:max-w-7xl md:p-8">
          {view === "overview" && (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12"><FilterBar startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} onPreset={handlePreset} /></div>
            <div className="col-span-12">
              <StatCard title={`Total Balance — ${activeBook.name}`} main={currencyFmt(totals.balance, activeBook.currency)}
                leftLabel="Income" leftValue={currencyFmt(totals.income, activeBook.currency)} rightLabel="Expenses" rightValue={currencyFmt(totals.expenses, activeBook.currency)} />
            </div>
            <div className="col-span-7"><ChartPanel data={chartData} title="By Day" /></div>
            <div className="col-span-5">
              <Card>
                <div className="mb-3 text-sm font-semibold text-slate-900">Recent Transactions</div>
                <div className="space-y-3">{filteredTxns.slice(0,8).map((t) => <TransactionRow key={t.id} t={t} nameOf={nameOf} ccy={activeBook.currency} />)}</div>
              </Card>
            </div>
          </div>
        )}

        {view === "insights" && (
          <div className="grid grid-cols-12 gap-6">
            <div className="col-span-12"><FilterBar startDate={startDate} endDate={endDate} setStartDate={setStartDate} setEndDate={setEndDate} onPreset={handlePreset} /></div>
            <div className="col-span-8"><ChartPanel data={chartData} title="By Day" /></div>
            <div className="col-span-4">
              <Card>
                <div className="mb-3 text-sm font-semibold text-slate-900">Breakdown</div>
                <div className="space-y-2 text-sm text-slate-700">
                  <div className="flex justify-between"><span>Income</span><span className="font-semibold text-emerald-600">{currencyFmt(totals.income, activeBook.currency)}</span></div>
                  <div className="flex justify-between"><span>Expenses</span><span className="font-semibold text-rose-600">{currencyFmt(totals.expenses, activeBook.currency)}</span></div>
                  <div className="mt-2 h-px bg-slate-200" />
                  <div className="flex justify-between"><span>Balance</span><span className="font-semibold">{currencyFmt(totals.balance, activeBook.currency)}</span></div>
                </div>
              </Card>
            </div>
            <div className="col-span-12">
              <Card>
                <div className="mb-3 text-sm font-semibold text-slate-900">Transactions</div>
                <div className="grid grid-cols-2 gap-3">{filteredTxns.slice(0,10).map((t) => <TransactionRow key={t.id} t={t} nameOf={nameOf} ccy={activeBook.currency} />)}</div>
              </Card>
            </div>
          </div>
        )}

            {view === "add" && (
              <div className="mx-auto max-w-2xl">
                <AddForm />
              </div>
            )}

        {view === "profile" && (
              <div className="mx-auto max-w-2xl">
                <ProfileForm />
          </div>
        )}
        </div>
      </div>

      <CreateBookModal 
        open={newBookOpen} 
        onClose={()=>setNewBookOpen(false)} 
        onCreate={createBook}
        defaultCurrency={activeBook?.currency || defaultSettings.defaultCurrency}
        defaultTimezone={activeBook?.timezone || defaultSettings.defaultTimezone}
      />
    </main>

    <Footer />
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white md:hidden">
        <div className="flex justify-around px-2 py-2">
          {mobileNavItems.map((item, index) => {
            const Component = item.href ? 'a' : 'button';
            const props = item.href ? { href: item.href } : { onClick: item.onClick };
            return (
              <Component
                key={index}
                {...props}
                className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
                  item.active
                    ? 'text-slate-900'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                <div className="h-5 w-5">{item.icon}</div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </Component>
            );
          })}
        </div>
      </div>
    </div>
  );
}

