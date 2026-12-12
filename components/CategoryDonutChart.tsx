"use client";

import React, { useMemo } from "react";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import { Transaction, CATEGORY_COLORS, CategoryType } from "@/types/ledger";

interface CategoryDonutChartProps {
  transactions: Transaction[];
}

export default function CategoryDonutChart({
  transactions,
}: CategoryDonutChartProps) {
  const { data, grandTotal } = useMemo(() => {
    const map: Record<string, number> = {};
    let total = 0;

    transactions.forEach((t) => {
      const amt = Number(t.amount);
      map[t.category] = (map[t.category] || 0) + amt;
      total += amt;
    });

    const formatted = Object.entries(map)
      .map(([name, value]) => ({
        name: name as CategoryType,
        value,
        percentage: total > 0 ? Math.round((value / total) * 100) : 0,
      }))
      .sort((a, b) => b.value - a.value);

    return { data: formatted, grandTotal: total };
  }, [transactions]);

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-slate-100 flex flex-col justify-between min-w-0">
      <div>
        <h3 className="text-sm sm:text-base font-bold text-slate-900">
          Revenue by Category
        </h3>
        <p className="text-[11px] sm:text-xs text-slate-400">
          Percentage share across service categories
        </p>
      </div>

      {data.length === 0 ? (
        <div className="h-56 sm:h-64 flex items-center justify-center text-sm text-slate-400">
          No category data available
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 mt-3">
          <div className="h-48 sm:h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={72}
                  paddingAngle={3}
                >
                  {data.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={CATEGORY_COLORS[entry.name] || "#94a3b8"}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "1px solid #e2e8f0",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [
                    `₹${Number(value || 0).toLocaleString("en-IN")}`,
                    "Revenue",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Category Breakdown Legend */}
          <div className="space-y-2 sm:space-y-2.5 min-w-0">
            {data.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: CATEGORY_COLORS[item.name] }}
                  />
                  <span className="font-medium text-slate-700 truncate">
                    {item.name}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-bold text-slate-900">
                    ₹{item.value.toLocaleString("en-IN")}
                  </span>
                  <span className="text-slate-400 ml-1">
                    ({item.percentage}%)
                  </span>
                </div>
              </div>
            ))}
            {grandTotal > 0 && (
              <div className="pt-2 border-t border-slate-100 flex justify-between text-xs font-bold text-slate-800">
                <span>Grand Total</span>
                <span>₹{grandTotal.toLocaleString("en-IN")}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
