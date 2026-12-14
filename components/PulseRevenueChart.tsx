"use client";

import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Transaction, TimeframeType } from "@/types/ledger";

interface PulseRevenueChartProps {
  transactions: Transaction[];
  timeframe: TimeframeType;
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

export default function PulseRevenueChart({
  transactions,
  timeframe,
}: PulseRevenueChartProps) {
  const pulseData = useMemo(() => {
    if (!transactions || transactions.length === 0) return [];

    let rawItems: { label: string; fullLabel: string; revenue: number }[] = [];

    // 1. DAY
    if (timeframe === "1d") {
      const map: Record<string, number> = {};
      transactions.forEach((t) => {
        if (t.entry_date) {
          map[t.entry_date] = (map[t.entry_date] || 0) + Number(t.amount || 0);
        }
      });

      const sortedDates = Object.keys(map).sort();
      if (sortedDates.length === 0) return [];

      const [sy, sm, sd] = sortedDates[0].split("-").map(Number);
      const [ey, em, ed] = sortedDates[sortedDates.length - 1]
        .split("-")
        .map(Number);
      const startMs = Date.UTC(sy, sm - 1, sd);
      const endMs = Date.UTC(ey, em - 1, ed);
      const oneDayMs = 24 * 60 * 60 * 1000;

      for (let ms = startMs; ms <= endMs; ms += oneDayMs) {
        const dateStr = new Date(ms).toISOString().split("T")[0];
        const [, m, day] = dateStr.split("-");
        rawItems.push({
          label: `${day}/${m}`,
          fullLabel: `Date: ${dateStr}`,
          revenue: map[dateStr] || 0,
        });
      }
    }
    // 2. WEEK
    else if (timeframe === "1w") {
      const weekMap: Record<string, number> = {};
      transactions.forEach((t) => {
        const ws = getWeekStartUTC(t.entry_date);
        if (ws) {
          weekMap[ws] = (weekMap[ws] || 0) + Number(t.amount || 0);
        }
      });

      const sortedWeeks = Object.keys(weekMap).sort();
      if (sortedWeeks.length === 0) return [];

      const [sy, sm, sd] = sortedWeeks[0].split("-").map(Number);
      const [ey, em, ed] = sortedWeeks[sortedWeeks.length - 1]
        .split("-")
        .map(Number);
      const startMs = Date.UTC(sy, sm - 1, sd);
      const endMs = Date.UTC(ey, em - 1, ed);
      const oneWeekMs = 7 * 24 * 60 * 60 * 1000;

      let weekCounter = 1;
      for (let ms = startMs; ms <= endMs; ms += oneWeekMs) {
        const wsStr = new Date(ms).toISOString().split("T")[0];
        rawItems.push({
          label: `W${weekCounter}`,
          fullLabel: `Week ${weekCounter} (From ${wsStr})`,
          revenue: weekMap[wsStr] || 0,
        });
        weekCounter++;
      }
    }
    // 3. MONTH
    else {
      const monthNames: Record<string, string> = {
        "01": "Jan",
        "02": "Feb",
        "03": "Mar",
        "04": "Apr",
        "05": "May",
        "06": "Jun",
        "07": "Jul",
        "08": "Aug",
        "09": "Sep",
        "10": "Oct",
        "11": "Nov",
        "12": "Dec",
      };
      const monthMap: Record<string, number> = {};
      transactions.forEach((t) => {
        if (t.entry_date && t.entry_date.length >= 7) {
          const ym = t.entry_date.slice(0, 7);
          monthMap[ym] = (monthMap[ym] || 0) + Number(t.amount || 0);
        }
      });

      rawItems = Object.entries(monthMap)
        .sort((a, b) => a[0].localeCompare(b[0]))
        .map(([ym, total]) => {
          const [y, m] = ym.split("-");
          return {
            label: `${monthNames[m] || m} '${y.slice(2)}`,
            fullLabel: `${monthNames[m] || m} ${y}`,
            revenue: total,
          };
        });
    }

    // প্রতিটি পয়েন্ট পর্যন্ত চলমান গড় (Running Average) হিসাব করা
    let cumulativeSum = 0;
    return rawItems.map((item, idx) => {
      cumulativeSum += item.revenue;
      return {
        ...item,
        runningAvg: Math.round(cumulativeSum / (idx + 1)),
      };
    });
  }, [transactions, timeframe]);

  const currentAverage =
    pulseData.length > 0 ? pulseData[pulseData.length - 1].runningAvg : 0;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 min-w-0">
      <div className="mb-3 sm:mb-4 flex items-start sm:items-center justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
            Revenue Pulse Tracker
          </h3>
          <p className="text-[11px] sm:text-xs text-slate-400 truncate">
            Growth pulse & running average (
            {timeframe === "1d"
              ? "Daily"
              : timeframe === "1w"
                ? "Weekly"
                : "Monthly"}{" "}
            scale)
          </p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {currentAverage > 0 && (
            <span className="bg-amber-50 border border-amber-200/80 text-amber-700 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold">
              Avg: ₹{currentAverage.toLocaleString("en-IN")}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Pulse
          </span>
        </div>
      </div>

      <div className="h-56 sm:h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={pulseData}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id="pulseGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#f1f5f9"
            />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 10 }}
              minTickGap={16}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#64748b", fontSize: 10 }}
              width={45}
            />
            <Tooltip
              contentStyle={{
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
                boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.05)",
              }}
              labelFormatter={(label, payload) =>
                payload?.[0]?.payload?.fullLabel || label
              }
              formatter={(value, name) => [
                `₹${Number(value || 0).toLocaleString("en-IN")}`,
                name === "runningAvg" ? "Running Avg" : "Revenue",
              ]}
            />
            <Area
              type="linear"
              dataKey="revenue"
              stroke="#10b981"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#pulseGradient)"
              animationDuration={450}
              animationEasing="ease-in-out"
              dot={{
                r: timeframe === "1d" ? 2 : 4,
                fill: "#10b981",
                strokeWidth: 0,
              }}
              activeDot={{
                r: 5.5,
                fill: "#059669",
                stroke: "#fff",
                strokeWidth: 2,
              }}
            />
            <Area
              type="monotone"
              dataKey="runningAvg"
              stroke="#f59e0b"
              strokeWidth={2}
              strokeDasharray="4 4"
              fillOpacity={0}
              dot={false}
              animationDuration={450}
              animationEasing="ease-in-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
