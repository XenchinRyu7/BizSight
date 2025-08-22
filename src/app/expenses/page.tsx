"use client";

import { useAppData } from "@/contexts/app-data-context";
import { TransactionsTable } from "@/components/transactions/transactions-table";
import { AddTransactionSheet } from "@/components/transactions/add-transaction-sheet";
import { useMemo } from "react";
import { PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ExpensesPage() {
  const { transactions } = useAppData();
  const expenseTransactions = useMemo(() =>
    transactions.filter((t) => t.type === "expense"),
    [transactions]
  );

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Expenses</h2>
          <p className="text-muted-foreground">
            Track and manage your spending.
          </p>
        </div>
        <AddTransactionSheet type="expense">
          <Button>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Expense
          </Button>
        </AddTransactionSheet>
      </div>
      <TransactionsTable transactions={expenseTransactions} type="expense" />
    </div>
  );
}
