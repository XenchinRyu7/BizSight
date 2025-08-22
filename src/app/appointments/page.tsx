
import { AppointmentCalendar } from "@/components/appointments/appointment-calendar";

export default function AppointmentsPage() {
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
      <AppointmentCalendar />
    </div>
  );
}
