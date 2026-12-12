"use client";

import React from "react";
import { Plus, Filter } from "lucide-react";
import { TimeframeType, CATEGORIES } from "@/types/ledger";

interface HeaderFiltersProps {
  timeframe: TimeframeType;
  setTimeframe: (tf: TimeframeType) => void;
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  onOpenModal: () => void;
}

export default function HeaderFilters({
  timeframe,
  setTimeframe,
  selectedCategory,
  setSelectedCategory,
  onOpenModal,
}: HeaderFiltersProps) {
  return (
    <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100">
      {/* Top Row on Mobile: Title + Mobile New Entry Button */}
      <div className="flex items-start sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Grow Tech <span className="text-blue-600">Cyber Ledger</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Full timeline revenue growth by Day, Week, and Month
          </p>
        </div>

        {/* Mobile-only Compact Add Button */}
        <button
          onClick={onOpenModal}
          className="sm:hidden inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-semibold px-3 py-2 rounded-xl shadow-sm transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New
        </button>
      </div>

      {/* Controls Container: Stacks cleanly on mobile, inline on tablet/desktop */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 w-full lg:w-auto">
        {/* Timeframe Grouping Switcher: Full-width 3-column grid on mobile */}
        <div className="grid grid-cols-3 sm:inline-flex bg-slate-100 p-1 rounded-xl w-full sm:w-auto">
          {(
            [
              { id: "1d", label: "Day" },
              { id: "1w", label: "Week" },
              { id: "1m", label: "Month" },
            ] as { id: TimeframeType; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setTimeframe(tab.id)}
              className={`px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-semibold rounded-lg transition-all text-center cursor-pointer ${
                timeframe === tab.id
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Category Filter Option */}
        <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-xl w-full sm:w-auto">
          <Filter className="w-4 h-4 text-slate-500 shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-xs sm:text-sm bg-transparent text-slate-700 font-medium focus:outline-none cursor-pointer w-full sm:w-auto"
          >
            <option value="all">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Tablet & Desktop Add New Entry Button */}
        <button
          onClick={onOpenModal}
          className="hidden sm:inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-all shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          New Entry
        </button>
      </div>
    </header>
  );
}
