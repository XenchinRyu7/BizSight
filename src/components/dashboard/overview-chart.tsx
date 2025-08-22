"use client"

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts"
import type { Transaction } from "@/lib/types";
import { format } from "date-fns";

interface OverviewChartProps {
  data: Transaction[];
}

export function OverviewChart({ data }: OverviewChartProps) {
  const monthlyData = data.reduce((acc, transaction) => {
    const month = format(new Date(transaction.date), 'MMM');
    if (!acc[month]) {
      acc[month] = { name: month, revenue: 0, expenses: 0 };
    }
    if (transaction.type === 'revenue') {
      acc[month].revenue += transaction.amount;
    } else {
      acc[month].expenses += transaction.amount;
    }
    return acc;
  }, {} as Record<string, { name: string, revenue: number, expenses: number }>);
  
  const chartData = Object.values(monthlyData).reverse();

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={chartData}>
        <XAxis
          dataKey="name"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `$${value}`}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--muted))' }}
          contentStyle={{ 
            background: 'hsl(var(--background))',
            border: '1px solid hsl(var(--border))',
            borderRadius: 'var(--radius)',
          }}
        />
        <Bar dataKey="revenue" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Revenue" />
        <Bar dataKey="expenses" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Expenses" />
      </BarChart>
    </ResponsiveContainer>
  )
}
