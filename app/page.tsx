"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { LayoutDashboard, BarChart3, History, Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Transaction, TimeframeType } from "@/types/ledger";
import HeaderFilters from "@/components/HeaderFilters";
import KpiCards from "@/components/KpiCards";
import RecordHighlights from "@/components/RecordHighlights";
import RevenueTrendChart from "@/components/RevenueTrendChart";
import PulseRevenueChart from "@/components/PulseRevenueChart";
import TransactionsTable from "@/components/TransactionsTable";
import AddEntryModal from "@/components/AddEntryModal";

type MobileTab = "overview" | "analytics" | "history";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [timeframe, setTimeframe] = useState<TimeframeType>("1d");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Mobile App-like Bottom Tab State
  const [mobileTab, setMobileTab] = useState<MobileTab>("overview");
  const [isDesktop, setIsDesktop] = useState(true);

  // স্ক্রিন সাইজ চেক করার জন্য যাতে hidden অবস্থায় চার্ট রেন্ডার না হয়
  useEffect(() => {
    const checkScreen = () => {
      setIsDesktop(window.innerWidth >= 768);
    };
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

  const refreshTransactions = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .order("entry_date", { ascending: false })
      .order("created_at", { ascending: false });

    if (!error && data) {
      setTransactions(data as Transaction[]);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadInitialData = async () => {
      const { data, error } = await supabase
        .from("transactions")
        .select("*")
        .order("entry_date", { ascending: false })
        .order("created_at", { ascending: false });

      if (isMounted) {
        if (!error && data) {
          setTransactions(data as Transaction[]);
        }
        setLoading(false);
      }
    };

    loadInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    if (selectedCategory === "all") return transactions;
    return transactions.filter((t) => t.category === selectedCategory);
  }, [transactions, selectedCategory]);

  const periodLabel =
    selectedCategory === "all" ? "All Time" : selectedCategory;

  const showCharts = isDesktop || mobileTab === "analytics";

  return (
    <main className="min-h-screen bg-slate-50/80 p-3.5 sm:p-6 md:p-8 pb-24 md:pb-8">
      <div className="max-w-7xl mx-auto space-y-5 sm:space-y-6">
        {/* Top Header & Filters */}
        <HeaderFilters
          timeframe={timeframe}
          setTimeframe={setTimeframe}
          selectedCategory={selectedCategory}
          setSelectedCategory={setSelectedCategory}
          onOpenModal={() => setIsModalOpen(true)}
        />

        {loading ? (
          <div className="py-20 text-center text-slate-500 font-medium">
            Loading ledger data...
          </div>
        ) : (
          <>
            {/* SECTION 1: Overview (KPI Cards + Record Highlights) */}
            {(isDesktop || mobileTab === "overview") && (
              <div className="space-y-5 sm:space-y-6">
                <KpiCards
                  transactions={filteredTransactions}
                  periodLabel={periodLabel}
                />
                <RecordHighlights transactions={filteredTransactions} />
              </div>
            )}

            {/* SECTION 2: Analytics (Bar Chart + Pulse Chart) */}
            {showCharts && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                <RevenueTrendChart
                  transactions={filteredTransactions}
                  timeframe={timeframe}
                />
                <PulseRevenueChart
                  transactions={filteredTransactions}
                  timeframe={timeframe}
                />
              </div>
            )}

            {/* SECTION 3: History (Transactions Table) */}
            {(isDesktop || mobileTab === "history") && (
              <div>
                <TransactionsTable
                  transactions={filteredTransactions}
                  onDeleteSuccess={refreshTransactions}
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* MOBILE BOTTOM APP-LIKE NAVIGATION BAR (< 768px) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1.5 shadow-[0_-4px_12px_rgba(0,0,0,0.04)]">
        <div className="grid grid-cols-4 items-center gap-1 max-w-md mx-auto">
          <button
            onClick={() => setMobileTab("overview")}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              mobileTab === "overview"
                ? "text-blue-600 bg-blue-50/70 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <LayoutDashboard className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">Overview</span>
          </button>

          <button
            onClick={() => setMobileTab("analytics")}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              mobileTab === "analytics"
                ? "text-blue-600 bg-blue-50/70 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">Charts</span>
          </button>

          <button
            onClick={() => setMobileTab("history")}
            className={`flex flex-col items-center justify-center py-1.5 rounded-xl transition-colors cursor-pointer ${
              mobileTab === "history"
                ? "text-blue-600 bg-blue-50/70 font-bold"
                : "text-slate-500 hover:text-slate-800 font-medium"
            }`}
          >
            <History className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">History</span>
          </button>

          {/* Quick Add Button in Bottom Bar */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex flex-col items-center justify-center py-1.5 rounded-xl bg-blue-600 text-white font-semibold active:scale-95 transition-transform shadow-xs cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            <span className="text-[11px] mt-0.5">Add</span>
          </button>
        </div>
      </nav>

      {/* Add New Entry Modal */}
      <AddEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshTransactions}
      />
    </main>
  );
}
