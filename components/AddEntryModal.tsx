"use client";

import React, { useState, useEffect } from "react";
import { X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { CATEGORIES, CategoryType } from "@/types/ledger";

interface AddEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddEntryModal({
  isOpen,
  onClose,
  onSuccess,
}: AddEntryModalProps) {
  const [entryDate, setEntryDate] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [category, setCategory] = useState<CategoryType>("Xerox & Print");
  const [quantity, setQuantity] = useState("1");
  const [amount, setAmount] = useState("");
  const [handledBy, setHandledBy] = useState("Aman");
  const [loading, setLoading] = useState(false);

  // React 19 ESLint এবং Next.js 16 Prerender—দুটো থেকেই সেফ থাকার জন্য
  useEffect(() => {
    const timer = setTimeout(() => {
      const today = new Date().toISOString().split("T")[0];
      setEntryDate((prev) => prev || today);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalDate = entryDate || new Date().toISOString().split("T")[0];
    if (!serviceName || !amount || !handledBy.trim()) return;

    setLoading(true);
    const { error } = await supabase.from("transactions").insert([
      {
        entry_date: finalDate,
        service_name: serviceName.trim(),
        category,
        quantity: Number(quantity) || 1,
        amount: Number(amount),
        handled_by: handledBy.trim(),
      },
    ]);

    setLoading(false);
    if (!error) {
      setServiceName("");
      setAmount("");
      setQuantity("1");
      onSuccess();
      onClose();
    } else {
      alert("Failed to save entry: " + error.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-100 p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Add New Transaction
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Handled By (Type or Select)
              </label>
              <input
                type="text"
                list="staff-names"
                required
                placeholder="Enter name..."
                value={handledBy}
                onChange={(e) => setHandledBy(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
              <datalist id="staff-names">
                <option value="Aman" />
                <option value="Joy" />
                <option value="Bijoy" />
                <option value="Biprajit" />
              </datalist>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategoryType)}
              className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Service Description (e.g., 10q B/W Xerox)
            </label>
            <input
              type="text"
              required
              placeholder="Enter service details..."
              value={serviceName}
              onChange={(e) => setServiceName(e.target.value)}
              className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Quantity
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount (₹)
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="e.g., 50"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full text-sm border border-slate-200 rounded-xl px-3 py-2 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white font-semibold py-2.5 rounded-xl transition-colors cursor-pointer"
          >
            {loading ? "Saving..." : "Save Entry"}
          </button>
        </form>
      </div>
    </div>
  );
}
