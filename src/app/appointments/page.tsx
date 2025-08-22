
"use client";

import { AppointmentCalendar } from "@/components/appointments/appointment-calendar";
import { useAuth } from "@/contexts/auth-context";

export default function AppointmentsPage() {
  const { user } = useAuth();
  
  if (!user || (user.role !== 'admin' && user.role !== 'root' && user.role !== 'manager' && user.role !== 'staff' && user.role !== 'viewer')) {
    return <div className="flex-1 space-y-4 p-4 sm:p-8">Access Denied. You do not have permission to view this page.</div>
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Appointments</h2>
          <p className="text-muted-foreground">
            Schedule and manage your appointments.
          </p>
        </div>
      </div>
      <AppointmentCalendar user={user} />
    </div>
  );
}
