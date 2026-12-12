"use client";

import React, { useEffect, useState, useMemo, useCallback } from "react";
import { supabase } from "@/lib/supabase";
import { Transaction, TimeframeType } from "@/types/ledger";
import HeaderFilters from "@/components/HeaderFilters";
import KpiCards from "@/components/KpiCards";
import RevenueTrendChart from "@/components/RevenueTrendChart";
import PulseRevenueChart from "@/components/PulseRevenueChart";
import TransactionsTable from "@/components/TransactionsTable";
import AddEntryModal from "@/components/AddEntryModal";

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Filter States
  const [timeframe, setTimeframe] = useState<TimeframeType>("1d");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);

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

  return (
    <main className="min-h-screen bg-slate-50/80 p-3.5 sm:p-6 md:p-8">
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
            {/* 4 Summary KPI Cards */}
            <KpiCards
              transactions={filteredTransactions}
              periodLabel={periodLabel}
            />

            {/* Main Money Charts (Bar Chart + Pulse Chart Side-by-Side) */}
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

            {/* Detailed Transactions Table with Delete Warning */}
            <TransactionsTable
              transactions={filteredTransactions}
              onDeleteSuccess={refreshTransactions}
            />
          </>
        )}
      </div>

      {/* Add New Entry Modal */}
      <AddEntryModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={refreshTransactions}
      />
    </main>
  );
}
