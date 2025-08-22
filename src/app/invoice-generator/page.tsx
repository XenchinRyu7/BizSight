"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { generateInvoiceDescription } from "@/ai/flows/generate-invoice-description";
import { Wand2, Copy } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function InvoiceGeneratorPage() {
  const [keywords, setKeywords] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!keywords.trim()) {
      toast({
        title: "Error",
        description: "Please enter some keywords to generate a description.",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    setDescription("");
    try {
      const result = await generateInvoiceDescription({ keywords });
      setDescription(result.description);
    } catch (error) {
      console.error("Failed to generate description:", error);
      toast({
        title: "Generation Failed",
        description: "Could not generate a description. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleCopy = () => {
    if (!description) return;
    navigator.clipboard.writeText(description);
    toast({
      title: "Copied!",
      description: "Invoice description copied to clipboard.",
    });
  }

  return (
    <div className="flex-1 space-y-4 p-4 sm:p-8">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Smart Invoice Generator</h2>
          <p className="text-muted-foreground">
            Generate professional invoice descriptions with AI.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Input</CardTitle>
            <CardDescription>
              Enter a few keywords about the service or product.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid w-full gap-1.5">
              <Label htmlFor="keywords">Keywords</Label>
              <Textarea
                id="keywords"
                placeholder="e.g., 'web design, 5 pages, e-commerce integration'"
                value={keywords}
                onChange={(e) => setKeywords(e.target.value)}
                rows={5}
              />
              <p className="text-sm text-muted-foreground">
                The more specific your keywords, the better the result.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleGenerate} disabled={isLoading}>
              <Wand2 className="mr-2 h-4 w-4" />
              {isLoading ? "Generating..." : "Generate Description"}
            </Button>
          </CardFooter>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Generated Description</CardTitle>
            <CardDescription>
              Review the AI-generated invoice description below.
            </CardDescription>
          </CardHeader>
          <CardContent className="min-h-[200px]">
            {isLoading ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-4/5" />
                </div>
            ) : description ? (
              <p className="text-sm whitespace-pre-wrap">{description}</p>
            ) : (
                <div className="flex items-center justify-center h-full">
                    <p className="text-muted-foreground">Your generated description will appear here.</p>
                </div>
            )}
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={handleCopy} disabled={!description || isLoading}>
                <Copy className="mr-2 h-4 w-4" />
                Copy
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
