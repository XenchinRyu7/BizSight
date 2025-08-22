
"use client";

import { useState } from "react";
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
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useAppData } from "@/contexts/app-data-context";
import { useToast } from "@/hooks/use-toast";

interface AddTransactionSheetProps {
  type: "revenue" | "expense";
  children: React.ReactNode;
}

export function AddTransactionSheet({ type, children }: AddTransactionSheetProps) {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { addTransaction } = useAppData();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !description || !amount) {
      toast({ title: "Missing fields", description: "Please fill out all required fields.", variant: "destructive" });
      return;
    }
    setIsLoading(true);
    try {
      const newTransaction = {
        type,
        date,
        description,
        amount: parseFloat(amount),
        ...(type === 'expense' && { category }),
      };
      await addTransaction(newTransaction);
      toast({ title: "Success!", description: `New ${type} added.` });

      // Reset form
      setDate(new Date());
      setDescription("");
      setAmount("");
      setCategory("");
      setOpen(false);
    } catch (error) {
        console.error("Failed to add transaction:", error);
        toast({ title: "Error", description: `Could not add ${type}.`, variant: "destructive" });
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
            <SheetTitle>Add New {type === "revenue" ? "Revenue" : "Expense"}</SheetTitle>
            <SheetDescription>
              Enter the details for your new {type}.
            </SheetDescription>
          </SheetHeader>
          <div className="grid gap-4 py-4 flex-1 overflow-y-auto">
            <div className="grid gap-2">
              <Label htmlFor="date">Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant={"outline"}
                    className={cn(
                      "justify-start text-left font-normal",
                      !date && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={`e.g., ${type === "revenue" ? "Client Payment" : "Office Supplies"}`}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            {type === "expense" && (
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Input
                  id="category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g., Software"
                />
              </div>
            )}
          </div>
          <SheetFooter>
            <SheetClose asChild>
              <Button type="button" variant="outline" disabled={isLoading}>Cancel</Button>
            </SheetClose>
            <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : `Save ${type}`}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
