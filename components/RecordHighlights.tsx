"use client";

import React, { useMemo } from "react";
import {
  Trophy,
  CalendarDays,
  CalendarRange,
  CalendarCheck,
} from "lucide-react";
import { Transaction } from "@/types/ledger";

interface RecordHighlightsProps {
  transactions: Transaction[];
}

function getWeekStartUTC(dateStr: string): string | null {
  const parts = dateStr?.split("-").map(Number);
  if (!parts || parts.length !== 3 || parts.some(isNaN)) return null;
  const [y, m, d] = parts;
  const dt = new Date(Date.UTC(y, m - 1, d));
  const day = dt.getUTCDay();
  const diff = day === 0 ? -6 : 1 - day;
  dt.setUTCDate(dt.getUTCDate() + diff);
  return dt.toISOString().split("T")[0];
}

export default function RecordHighlights({
  transactions,
}: RecordHighlightsProps) {
  const records = useMemo(() => {
    if (!transactions || transactions.length === 0) {
      return {
        bestDay: null,
        bestWeek: null,
        bestMonth: null,
      };
    }

    const dayMap: Record<string, number> = {};
    const weekMap: Record<string, number> = {};
    const monthMap: Record<string, number> = {};

    transactions.forEach((t) => {
      const amt = Number(t.amount || 0);
      if (!t.entry_date) return;

      // 1. Day total
      dayMap[t.entry_date] = (dayMap[t.entry_date] || 0) + amt;

      // 2. Week total
      const ws = getWeekStartUTC(t.entry_date);
      if (ws) {
        weekMap[ws] = (weekMap[ws] || 0) + amt;
      }

      // 3. Month total
      if (t.entry_date.length >= 7) {
        const ym = t.entry_date.slice(0, 7);
        monthMap[ym] = (monthMap[ym] || 0) + amt;
      }
    });

    // Highest Day
    const topDayEntry = Object.entries(dayMap).sort((a, b) => b[1] - a[1])[0];

    // Highest Week
    const topWeekEntry = Object.entries(weekMap).sort((a, b) => b[1] - a[1])[0];

    // Highest Month
    const topMonthEntry = Object.entries(monthMap).sort(
      (a, b) => b[1] - a[1],
    )[0];

    const monthNames: Record<string, string> = {
      "01": "January",
      "02": "February",
      "03": "March",
      "04": "April",
      "05": "May",
      "06": "June",
      "07": "July",
      "08": "August",
      "09": "September",
      "10": "October",
      "11": "November",
      "12": "December",
    };

    let formattedMonth = null;
    if (topMonthEntry) {
      const [y, m] = topMonthEntry[0].split("-");
      formattedMonth = {
        label: `${monthNames[m] || m} ${y}`,
        amount: topMonthEntry[1],
      };
    }

    let formattedWeek = null;
    if (topWeekEntry) {
      const [wy, wm, wd] = topWeekEntry[0].split("-").map(Number);
      const startMs = Date.UTC(wy, wm - 1, wd);
      const endStr = new Date(startMs + 6 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0];
      formattedWeek = {
        label: `${topWeekEntry[0].slice(5)} to ${endStr.slice(5)}`,
        amount: topWeekEntry[1],
      };
    }

    return {
      bestDay: topDayEntry
        ? { label: topDayEntry[0], amount: topDayEntry[1] }
        : null,
      bestWeek: formattedWeek,
      bestMonth: formattedMonth,
    };
  }, [transactions]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {/* Highest Day */}
      <div className="bg-linear-to-br from-blue-50/80 to-white p-4 rounded-2xl border border-blue-100/80 shadow-xs flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600">
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>Highest Day</span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1 truncate">
            {records.bestDay
              ? `₹${records.bestDay.amount.toLocaleString("en-IN")}`
              : "₹0"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {records.bestDay ? `Date: ${records.bestDay.label}` : "No data"}
          </p>
        </div>
        <div className="p-2.5 bg-blue-100/70 text-blue-600 rounded-xl shrink-0">
          <CalendarDays className="w-5 h-5" />
        </div>
      </div>

      {/* Highest Week */}
      <div className="bg-linear-to-br from-emerald-50/80 to-white p-4 rounded-2xl border border-emerald-100/80 shadow-xs flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-600">
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>Highest Week</span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1 truncate">
            {records.bestWeek
              ? `₹${records.bestWeek.amount.toLocaleString("en-IN")}`
              : "₹0"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {records.bestWeek ? `Week: ${records.bestWeek.label}` : "No data"}
          </p>
        </div>
        <div className="p-2.5 bg-emerald-100/70 text-emerald-600 rounded-xl shrink-0">
          <CalendarRange className="w-5 h-5" />
        </div>
      </div>

      {/* Highest Month */}
      <div className="bg-linear-to-br from-amber-50/80 to-white p-4 rounded-2xl border border-amber-100/80 shadow-xs flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-amber-600">
            <Trophy className="w-3.5 h-3.5 shrink-0" />
            <span>Highest Month</span>
          </div>
          <p className="text-lg sm:text-xl font-bold text-slate-900 mt-1 truncate">
            {records.bestMonth
              ? `₹${records.bestMonth.amount.toLocaleString("en-IN")}`
              : "₹0"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">
            {records.bestMonth ? records.bestMonth.label : "No data"}
          </p>
        </div>
        <div className="p-2.5 bg-amber-100/70 text-amber-600 rounded-xl shrink-0">
          <CalendarCheck className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
