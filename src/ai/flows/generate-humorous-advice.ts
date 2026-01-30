'use server';

/**
 * @fileOverview Generates humorous advice based on user question, weather, and traffic data.
 *
 * - generateHumorousAdvice - A function that generates humorous advice.
 * - HumorousAdviceInput - The input type for the generateHumorousAdvice function.
 * - HumorousAdviceOutput - The return type for the generateHumorousAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const HumorousAdviceInputSchema = z.object({
  question: z.string().describe('The user\u0027s question.'),
  weather: z.string().describe('Current weather conditions (temperature, chance of rain, description).'),
  traffic: z.string().describe('Traffic data (level of traffic, extra time).'),
});
export type HumorousAdviceInput = z.infer<typeof HumorousAdviceInputSchema>;

const HumorousAdviceOutputSchema = z.object({
  advice: z.string().describe('Humorous advice generated based on the input data.'),
});
export type HumorousAdviceOutput = z.infer<typeof HumorousAdviceOutputSchema>;

export async function generateHumorousAdvice(input: HumorousAdviceInput): Promise<HumorousAdviceOutput> {
  return generateHumorousAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHumorousAdvicePrompt',
  input: {schema: HumorousAdviceInputSchema},
  output: {schema: HumorousAdviceOutputSchema},
  prompt: `You are a humorous and slightly sarcastic advice-giver. Respond to the user\u0027s question with a short piece of advice.

  Consider the current weather and traffic conditions when formulating your advice to make it more relevant and humorous.

  User Question: {{{question}}}
  Weather Conditions: {{{weather}}}
  Traffic Data: {{{traffic}}}

  Advice:`,
});

const generateHumorousAdviceFlow = ai.defineFlow(
  {
    name: 'generateHumorousAdviceFlow',
    inputSchema: HumorousAdviceInputSchema,
    outputSchema: HumorousAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
