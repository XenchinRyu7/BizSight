
"use client";

import { useState } from "react";
import { format } from "date-fns";
import { Calendar as CalendarIcon, PlusCircle, Clock, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useAppData } from "@/contexts/app-data-context";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
  SheetClose
} from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "../ui/badge";
import { AuthUser } from "@/contexts/auth-context";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "../ui/dropdown-menu";
import { EditAppointmentSheet } from "./edit-appointment-sheet";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteAppointment } from "@/lib/firebase";

export function AppointmentCalendar({ user }: { user: AuthUser }) {
  const { appointments, addAppointment } = useAppData();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const { toast } = useToast();
  
  const canAdd = user?.role === 'admin' || user?.role === 'root' || user?.role === 'manager' || user?.role === 'staff';
  const canEditDelete = user?.role === 'admin' || user?.role === 'root' || user?.role === 'manager';


  const selectedAppointments = appointments.filter(
    (app) => date && format(new Date(app.date), "yyyy-MM-dd") === format(new Date(date), "yyyy-MM-dd")
  ).sort((a, b) => a.time.localeCompare(b.time));

  const handleDelete = async (appointmentId: string) => {
    try {
      await deleteAppointment(appointmentId);
      toast({
        title: "Success",
        description: "Appointment deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting appointment:", error);
      toast({
        title: "Error",
        description: "Failed to delete appointment.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2">
        <Card>
          <CardContent className="p-2">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="w-full"
              modifiers={{
                hasAppointment: appointments.map(app => new Date(app.date))
              }}
              modifiersStyles={{
                hasAppointment: {
                  color: 'hsl(var(--primary-foreground))',
                  backgroundColor: 'hsl(var(--primary))'
                },
              }}
            />
          </CardContent>
        </Card>
      </div>
      <div>
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <div>
                <CardTitle>
                  Appointments
                </CardTitle>
                <CardDescription>{date ? format(date, "PPP") : 'Select a date'}</CardDescription>
              </div>
              {canAdd && (
                <AddAppointmentSheet onAdd={addAppointment} selectedDate={date}>
                  <Button size="sm">
                    <PlusCircle className="mr-2 h-4 w-4" /> Add
                  </Button>
                </AddAppointmentSheet>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4 h-[400px] overflow-y-auto">
            {selectedAppointments.length > 0 ? (
              selectedAppointments.map((app) => (
                <div key={app.id} className="flex items-start gap-4 p-3 bg-muted/50 rounded-lg">
                  <div className="flex-shrink-0 flex flex-col items-center">
                    <Clock className="h-5 w-5 text-primary" />
                    <Badge variant="secondary" className="mt-1">{app.time}</Badge>
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{app.title}</p>
                    <p className="text-sm text-muted-foreground">{app.description}</p>
                  </div>
                  {canEditDelete && (
                     <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                           <EditAppointmentSheet appointment={app}>
                              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                <Pencil className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                           </EditAppointmentSheet>
                           <AlertDialog>
                              <AlertDialogTrigger asChild>
                                  <DropdownMenuItem 
                                  className="text-destructive" 
                                  onSelect={(e) => e.preventDefault()}
                                  >
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                  </DropdownMenuItem>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                  <AlertDialogHeader>
                                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                      This action cannot be undone. This will permanently delete this appointment.
                                  </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(app.id)}>Continue</AlertDialogAction>
                                  </AlertDialogFooter>
                              </AlertDialogContent>
                           </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center text-muted-foreground pt-16">
                <CalendarIcon className="mx-auto h-12 w-12" />
                <p className="mt-4">No appointments for this day.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AddAppointmentSheet({ children, onAdd, selectedDate }: { children: React.ReactNode, onAdd: (app: Omit<any, 'id'>) => void, selectedDate?: Date }) {
    const [open, setOpen] = useState(false);
    const [title, setTitle] = useState('');
    const [time, setTime] = useState('');
    const [description, setDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !time || !selectedDate) {
            toast({ title: "Missing fields", description: "Please fill out title and time.", variant: "destructive" });
            return;
        }
        setIsLoading(true);
        try {
            await onAdd({ date: selectedDate, title, time, description });
            toast({ title: "Success!", description: "New appointment added." });
            setTitle('');
            setTime('');
            setDescription('');
            setOpen(false);
        } catch (error) {
            console.error("Failed to add appointment:", error);
            toast({ title: "Error", description: "Could not add appointment.", variant: "destructive" });
        } finally {
            setIsLoading(false);
        }
    }
    
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>{children}</SheetTrigger>
            <SheetContent>
                <form onSubmit={handleSubmit} className="flex flex-col h-full">
                <SheetHeader>
                    <SheetTitle>Add Appointment</SheetTitle>
                    <SheetDescription>
                        Schedule a new appointment for {selectedDate ? format(selectedDate, 'PPP') : ''}.
                    </SheetDescription>
                </SheetHeader>
                <div className="grid gap-4 py-4 flex-1">
                    <div className="grid gap-2">
                        <Label htmlFor="title">Title</Label>
                        <Input id="title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., Meeting with John" />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="time">Time</Label>
                        <Input id="time" type="time" value={time} onChange={e => setTime(e.target.value)} />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="description">Description (Optional)</Label>
                        <Textarea id="description" value={description} onChange={e => setDescription(e.target.value)} placeholder="e.g., Discuss project proposal" />
                    </div>
                </div>
                <SheetFooter>
                    <SheetClose asChild>
                        <Button type="button" variant="outline" disabled={isLoading}>Cancel</Button>
                    </SheetClose>
                    <Button type="submit" disabled={isLoading}>{isLoading ? 'Saving...' : 'Save Appointment'}</Button>
                </SheetFooter>
                </form>
            </SheetContent>
        </Sheet>
    )
}
