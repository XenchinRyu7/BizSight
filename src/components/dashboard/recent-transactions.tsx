import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar";
import type { Transaction } from '@/lib/types';
import { cn } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";

export function RecentTransactions({ transactions }: { transactions: Transaction[] }) {
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-4">
      {recentTransactions.length > 0 ? recentTransactions.map((transaction) => (
        <div key={transaction.id} className="flex items-center">
          <Avatar className="h-9 w-9">
            <AvatarFallback className={cn(
              transaction.type === 'revenue' ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900',
            )}>
              {transaction.type === 'revenue' ? 
                <ArrowUpRight className="h-4 w-4 text-green-600 dark:text-green-400" /> : 
                <ArrowDownLeft className="h-4 w-4 text-red-600 dark:text-red-400" />
              }
            </AvatarFallback>
          </Avatar>
          <div className="ml-4 space-y-1">
            <p className="text-sm font-medium leading-none">{transaction.description}</p>
            <p className="text-sm text-muted-foreground">{new Date(transaction.date).toLocaleDateString()}</p>
          </div>
          <div className={cn("ml-auto font-medium", transaction.type === 'revenue' ? 'text-green-600' : 'text-red-600')}>
            {transaction.type === 'revenue' ? '+' : '-'}${transaction.amount.toLocaleString()}
          </div>
        </div>
      )) : (
        <p className="text-sm text-muted-foreground text-center py-8">No transactions in this period.</p>
      )}
    </div>
  )
}
