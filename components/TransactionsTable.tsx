"use client";

import React, { useState } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Transaction, CATEGORIES, CATEGORY_COLORS } from "@/types/ledger";

interface TransactionsTableProps {
  transactions: Transaction[];
  onDeleteSuccess: () => void;
}

export default function TransactionsTable({
  transactions,
  onDeleteSuccess,
}: TransactionsTableProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [itemToDelete, setItemToDelete] = useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredList =
    selectedCategory === "All"
      ? transactions
      : transactions.filter((t) => t.category === selectedCategory);

  const confirmDelete = async () => {
    if (!itemToDelete) return;

    setIsDeleting(true);
    const { error } = await supabase
      .from("transactions")
      .delete()
      .eq("id", itemToDelete.id);
    setIsDeleting(false);

    if (!error) {
      setItemToDelete(null);
      onDeleteSuccess();
    } else {
      alert("Failed to delete entry: " + error.message);
    }
  };

  return (
    <>
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100">
        {/* Header & Category Filter Pills */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Transaction History
            </h3>
            <p className="text-xs text-slate-400">
              Showing {filteredList.length} records
            </p>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap no-scrollbar">
            <button
              onClick={() => setSelectedCategory("All")}
              className={`px-3 py-1.5 sm:py-1 text-xs font-semibold rounded-full transition-colors shrink-0 cursor-pointer ${
                selectedCategory === "All"
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              All
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 sm:py-1 text-xs font-semibold rounded-full transition-colors shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* MOBILE VIEW: Stacked Cards (< 640px) */}
        <div className="sm:hidden space-y-2.5">
          {filteredList.length === 0 ? (
            <div className="py-8 text-center text-sm text-slate-400">
              No records found
            </div>
          ) : (
            filteredList.slice(0, 50).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 leading-snug">
                    {item.service_name}
                  </p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-sm font-bold text-slate-900">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </span>
                    <button
                      onClick={() => setItemToDelete(item)}
                      className="p-1 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer"
                      title="Delete entry"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold"
                      style={{
                        backgroundColor: `${CATEGORY_COLORS[item.category]}15`,
                        color: CATEGORY_COLORS[item.category],
                      }}
                    >
                      {item.category}
                    </span>
                    <span className="text-slate-400">
                      • Qty: {item.quantity}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 text-slate-700">
                      {item.handled_by}
                    </span>
                    <span className="text-slate-400 font-medium">
                      {item.entry_date}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* DESKTOP & TABLET VIEW: Full Table (>= 640px) */}
        <div className="hidden sm:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-xs font-semibold text-slate-400 uppercase">
                <th className="py-3 px-2">Date</th>
                <th className="py-3 px-2">Service Details</th>
                <th className="py-3 px-2">Category</th>
                <th className="py-3 px-2 text-center">Qty</th>
                <th className="py-3 px-2">Handled By</th>
                <th className="py-3 px-2 text-right">Amount (₹)</th>
                <th className="py-3 px-2 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 text-sm">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No records found
                  </td>
                </tr>
              ) : (
                filteredList.slice(0, 50).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3 px-2 text-slate-600 whitespace-nowrap font-medium">
                      {item.entry_date}
                    </td>
                    <td className="py-3 px-2 text-slate-900 font-medium">
                      {item.service_name}
                    </td>
                    <td className="py-3 px-2 whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold"
                        style={{
                          backgroundColor: `${CATEGORY_COLORS[item.category]}15`,
                          color: CATEGORY_COLORS[item.category],
                        }}
                      >
                        {item.category}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-center text-slate-600">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">
                        {item.handled_by}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right font-bold text-slate-900">
                      ₹{Number(item.amount).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3 px-2 text-center">
                      <button
                        onClick={() => setItemToDelete(item)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                        title="Delete entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CUSTOM DELETE WARNING MODAL */}
      {itemToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="bg-white w-full max-w-sm rounded-2xl shadow-xl border border-slate-100 p-5 sm:p-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3">
              <div className="p-2.5 bg-red-50 text-red-600 rounded-xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <button
                onClick={() => !isDeleting && setItemToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4">
              <h3 className="text-lg font-bold text-slate-900">
                Delete Transaction?
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Are you sure you want to delete this entry? This action cannot
                be undone and will update your revenue charts.
              </p>

              {/* Entry Details Preview Box */}
              <div className="mt-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs space-y-1">
                <p className="font-semibold text-slate-900 truncate">
                  {itemToDelete.service_name}
                </p>
                <div className="flex items-center justify-between text-slate-500">
                  <span>
                    {itemToDelete.entry_date} • {itemToDelete.handled_by}
                  </span>
                  <span className="font-bold text-slate-900">
                    ₹{Number(itemToDelete.amount).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 mt-5">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setItemToDelete(null)}
                className="w-full py-2.5 px-4 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDelete}
                className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:bg-red-300 rounded-xl transition-colors cursor-pointer"
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
