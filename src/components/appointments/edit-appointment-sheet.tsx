
"use client";

import { useState, useEffect } from "react";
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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Appointment } from "@/lib/types";
import { updateAppointment } from "@/lib/firebase";
import { format } from "date-fns";
import { Timestamp } from "firebase/firestore";

interface EditAppointmentSheetProps {
  appointment: Appointment;
  children: React.ReactNode;
}

export function EditAppointmentSheet({ appointment, children }: EditAppointmentSheetProps) {
  const [title, setTitle] = useState(appointment.title);
  const [time, setTime] = useState(appointment.time);
  const [description, setDescription] = useState(appointment.description || "");
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (open) {
      setTitle(appointment.title);
      setTime(appointment.time);
      setDescription(appointment.description || "");
    }
  }, [open, appointment]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !time) {
      toast({ title: "Missing fields", description: "Please fill out title and time.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const updatedData: Partial<Appointment> & { date: Timestamp } = { 
        date: Timestamp.fromDate(appointment.date),
        title, 
        time, 
        description 
      };
      await updateAppointment(appointment.id, updatedData);
      toast({ title: "Success!", description: "Appointment updated." });
      setOpen(false);

    } catch (error) {
        console.error("Failed to update appointment:", error);
        toast({ title: "Error", description: `Could not update appointment.`, variant: "destructive" });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{children}</SheetTrigger>
      <SheetContent>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <SheetHeader>
            <SheetTitle>Edit Appointment</SheetTitle>
            <SheetDescription>
              Update the details for your appointment on {format(appointment.date, 'PPP')}.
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
            <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
