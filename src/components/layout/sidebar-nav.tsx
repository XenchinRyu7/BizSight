
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  CircleDollarSign,
  CreditCard,
  Calendar,
  FileText,
  Users
} from "lucide-react";
import { useAuth } from "@/contexts/auth-context";

const defaultNavItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/revenue", label: "Revenue", icon: CircleDollarSign },
  { href: "/expenses", label: "Expenses", icon: CreditCard },
  { href: "/invoices", label: "Invoices", icon: FileText },
  { href: "/appointments", label: "Appointments", icon: Calendar },
];

const adminNavItems = [
    { href: "/admin/users", label: "User Management", icon: Users },
]

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useAuth();

  const navItems = [...defaultNavItems];

  if (user?.role === 'admin' || user?.role === 'root') {
    navItems.push(...adminNavItems);
  }

  // Add invoice generator only if user has permission to add invoices
  const canAddInvoices = user?.role === 'admin' || user?.role === 'root' || user?.role === 'manager' || user?.role === 'staff';
  if (canAddInvoices) {
    navItems.push({ href: "/invoice-generator", label: "Invoice Generator", icon: FileText });
  }


  return (
    <SidebarMenu>
      {navItems.map((item) => (
        <SidebarMenuItem key={item.href}>
          <SidebarMenuButton
            as={Link}
            href={item.href}
            isActive={pathname.startsWith(item.href) && (item.href !== '/' || pathname === '/')}
            tooltip={item.label}
          >
            <item.icon />
            <span>{item.label}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );
}
