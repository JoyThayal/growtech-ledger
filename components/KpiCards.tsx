"use client";

import React from "react";
import { IndianRupee, Layers, Award, Users } from "lucide-react";
import { Transaction } from "@/types/ledger";

interface KpiCardsProps {
  transactions: Transaction[];
  periodLabel: string;
}

export default function KpiCards({ transactions, periodLabel }: KpiCardsProps) {
  const totalRevenue = transactions.reduce(
    (sum, t) => sum + Number(t.amount),
    0,
  );
  const totalWorks = transactions.reduce(
    (sum, t) => sum + Number(t.quantity || 1),
    0,
  );

  // Top category calculation
  const categoryTotals: Record<string, number> = {};
  transactions.forEach((t) => {
    categoryTotals[t.category] =
      (categoryTotals[t.category] || 0) + Number(t.amount);
  });
  const topCategoryEntry = Object.entries(categoryTotals).sort(
    (a, b) => b[1] - a[1],
  )[0];

  // Joy vs Aman calculation
  const joyTotal = transactions
    .filter((t) => t.handled_by === "Joy")
    .reduce((sum, t) => sum + Number(t.amount), 0);
  const amanTotal = transactions
    .filter((t) => t.handled_by === "Aman")
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Card 1: Total Revenue */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 truncate">
            Revenue ({periodLabel})
          </span>
          <div className="p-1.5 sm:p-2 bg-blue-50 text-blue-600 rounded-xl shrink-0">
            <IndianRupee className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-bold text-slate-900 truncate">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 truncate">
            {transactions.length} entries recorded
          </p>
        </div>
      </div>

      {/* Card 2: Total Quantity / Works */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 truncate">
            Tasks / Copies
          </span>
          <div className="p-1.5 sm:p-2 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
            <Layers className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-lg sm:text-2xl font-bold text-slate-900 truncate">
            {totalWorks.toLocaleString("en-IN")}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 truncate">
            Prints, xerox & online
          </p>
        </div>
      </div>

      {/* Card 3: Top Category */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 truncate">
            Top Category
          </span>
          <div className="p-1.5 sm:p-2 bg-amber-50 text-amber-600 rounded-xl shrink-0">
            <Award className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-2.5 sm:mt-3">
          <p className="text-base sm:text-xl font-bold text-slate-900 truncate">
            {topCategoryEntry ? topCategoryEntry[0] : "No Data"}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 sm:mt-1 truncate">
            {topCategoryEntry
              ? `₹${topCategoryEntry[1].toLocaleString("en-IN")}`
              : "—"}
          </p>
        </div>
      </div>

      {/* Card 4: Joy vs Aman */}
      <div className="bg-white p-3.5 sm:p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between min-w-0">
        <div className="flex items-start justify-between gap-2">
          <span className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-400 truncate">
            Aman vs Joy
          </span>
          <div className="p-1.5 sm:p-2 bg-purple-50 text-purple-600 rounded-xl shrink-0">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="flex items-baseline justify-between sm:justify-start gap-2 sm:gap-3 mt-2.5 sm:mt-3 min-w-0">
          <div className="min-w-0">
            <span className="text-[10px] sm:text-xs text-slate-400 block">
              Aman
            </span>
            <span className="text-sm sm:text-lg font-bold text-slate-900 block truncate">
              ₹{amanTotal.toLocaleString("en-IN")}
            </span>
          </div>
          <span className="text-slate-200 shrink-0">|</span>
          <div className="min-w-0">
            <span className="text-[10px] sm:text-xs text-slate-400 block">
              Joy
            </span>
            <span className="text-sm sm:text-lg font-bold text-blue-600 block truncate">
              ₹{joyTotal.toLocaleString("en-IN")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
