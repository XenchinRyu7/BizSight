'use server';

/**
 * @fileOverview AI flow to generate invoice descriptions based on keywords.
 *
 * - generateInvoiceDescription - A function that generates an invoice description.
 * - GenerateInvoiceDescriptionInput - The input type for the generateInvoiceDescription function.
 * - GenerateInvoiceDescriptionOutput - The return type for the generateInvoiceDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateInvoiceDescriptionInputSchema = z.object({
  keywords: z
    .string()
    .describe("Keywords to generate the invoice description from."),
});
export type GenerateInvoiceDescriptionInput = z.infer<typeof GenerateInvoiceDescriptionInputSchema>;

const GenerateInvoiceDescriptionOutputSchema = z.object({
  description: z.string().describe("The generated invoice description."),
});
export type GenerateInvoiceDescriptionOutput = z.infer<typeof GenerateInvoiceDescriptionOutputSchema>;

export async function generateInvoiceDescription(input: GenerateInvoiceDescriptionInput): Promise<GenerateInvoiceDescriptionOutput> {
  return generateInvoiceDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateInvoiceDescriptionPrompt',
  input: {schema: GenerateInvoiceDescriptionInputSchema},
  output: {schema: GenerateInvoiceDescriptionOutputSchema},
  prompt: `You are an expert invoice description generator.

  Based on the keywords provided, generate a detailed and professional invoice description.

  Keywords: {{{keywords}}}`,
});

const generateInvoiceDescriptionFlow = ai.defineFlow(
  {
    name: 'generateInvoiceDescriptionFlow',
    inputSchema: GenerateInvoiceDescriptionInputSchema,
    outputSchema: GenerateInvoiceDescriptionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
