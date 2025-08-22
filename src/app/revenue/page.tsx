"use client";

import { useAppData } from "@/contexts/app-data-context";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { AddTransactionSheet } from "@/components/transactions/add-transaction-sheet";
import { useMemo } from "react";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/auth-context";

export default function RevenuePage() {
  const { transactions } = useAppData();
  const { user } = useAuth();
  const revenueTransactions = useMemo(() =>
    transactions.filter((t) => t.type === "revenue"),
    [transactions]
  );
  
  const canAdd = user?.role === 'admin' || user?.role === 'root' || user?.role === 'manager' || user?.role === 'staff';

  if (!user || (user.role !== 'admin' && user.role !== 'root' && user.role !== 'manager' && user.role !== 'staff' && user.role !== 'viewer')) {
    return <div className="flex-1 space-y-4 p-4 sm:p-8">Access Denied. You do not have permission to view this page.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Revenue</h2>
          <p className="text-muted-foreground">
            Track and manage your income.
          </p>
        </div>
        {canAdd && (
          <AddTransactionSheet type="revenue">
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Revenue
            </Button>
          </AddTransactionSheet>
        )}
      </div>
      <TransactionsTable transactions={revenueTransactions} type="revenue" />
    </div>
  );
}
