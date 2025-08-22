
"use client";

import { useAppData } from "@/contexts/app-data-context";
import { CustomerTable } from "./customer-table";
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { useAuth } from "@/contexts/auth-context";
import { AddCustomerSheet } from "@/components/customers/add-customer-sheet";

export default function CustomersPage() {
  const { customers } = useAppData();
  const { user } = useAuth();
  
  const canAdd = user?.role === 'admin' || user?.role === 'root' || user?.role === 'manager' || user?.role === 'staff';

  if (!user || (user.role !== 'admin' && user.role !== 'root' && user?.role !== 'manager' && user?.role !== 'staff' && user?.role !== 'viewer')) {
    return <div className="flex-1 space-y-4 p-4 sm:p-8">Access Denied. You do not have permission to view this page.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Customers</h2>
          <p className="text-muted-foreground">
            Manage your customer base.
          </p>
        </div>
        {canAdd && (
            <AddCustomerSheet>
                <Button>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Customer
                </Button>
          </AddCustomerSheet>
        )}
      </div>
      <CustomerTable customers={customers} />
    </div>
  );
}
