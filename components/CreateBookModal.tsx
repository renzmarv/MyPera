"use client";
import { useState } from "react";
import { settings } from "@/lib/data";

type BookType = "personal" | "trip" | "project" | "business";

interface CreateBookModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (book: Omit<Book, "id" | "createdAt" | "createdBy">) => void;
  defaultCurrency?: string;
  defaultTimezone?: string;
}

interface Book {
  id: string; name: string; type: BookType; currency: string; timezone: string;
  createdBy: string; createdAt: string; archivedAt?: string | null;
}

export default function CreateBookModal({ 
  open, 
  onClose, 
  onCreate,
  defaultCurrency = "PHP",
  defaultTimezone 
}: CreateBookModalProps) {
  const [name, setName] = useState("");
  const [type, setType] = useState<BookType>("personal");
  const [currency, setCurrency] = useState(defaultCurrency);
  const [timezone, setTimezone] = useState(defaultTimezone || settings.defaultTimezone);

  if (!open) return null;
  
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/30 backdrop-blur-sm p-4" onClick={onClose}>
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl" onClick={(e)=>e.stopPropagation()}>
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-slate-900">Create New Book</h2>
            <button 
              onClick={onClose}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          <p className="text-sm text-slate-500">Add a new book to organize your expenses</p>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="block mb-2 text-sm font-semibold text-slate-700">Book Name</label>
            <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-white shadow-sm">
                <svg className="h-5 w-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                </svg>
              </div>
              <input 
                className="flex-1 rounded-xl border-0 bg-white px-3 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" 
                placeholder="e.g., Personal, Japan Trip" 
                value={name} 
                onChange={(e)=>setName(e.target.value)} 
              />
            </div>
          </div>
          
          <div>
            <label className="block mb-2 text-sm font-semibold text-slate-700">Type</label>
            <div className="relative">
              <select 
                className="w-full rounded-2xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green appearance-none pr-10" 
                value={type} 
                onChange={(e)=>setType(e.target.value as BookType)}
              >
                <option value="personal">Personal</option>
                <option value="trip">Trip</option>
                <option value="project">Project</option>
                <option value="business">Business</option>
              </select>
              <svg className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">Currency</label>
              <input 
                className="w-full rounded-2xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" 
                value={currency} 
                onChange={(e)=>setCurrency(e.target.value.toUpperCase())} 
              />
            </div>
            <div>
              <label className="block mb-2 text-sm font-semibold text-slate-700">Timezone</label>
              <input 
                className="w-full rounded-2xl border-0 bg-slate-50 px-4 py-3 text-sm font-medium shadow-sm focus:ring-2 focus:ring-bottle-green" 
                value={timezone} 
                onChange={(e)=>setTimezone(e.target.value)} 
              />
            </div>
          </div>
          
          <div className="flex gap-3 pt-2">
            <button 
              className="flex-1 rounded-2xl bg-slate-100 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-200 transition-all" 
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              className="flex-1 rounded-2xl bg-bottle-green px-5 py-3 text-sm font-semibold text-white shadow-md hover:shadow-lg transition-all"
              onClick={() => {
                if (!name.trim()) return;
                onCreate({ name: name.trim(), type, currency, timezone, archivedAt: null });
                setName("");
                setType("personal");
                setCurrency(defaultCurrency);
                setTimezone(defaultTimezone || settings.defaultTimezone);
              }}
            >
              Create Book
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

