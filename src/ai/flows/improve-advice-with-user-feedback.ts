'use server';
/**
 * @fileOverview A flow that improves the generated advice based on user feedback.
 *
 * - improveAdviceWithUserFeedback - A function that handles the advice improvement process.
 * - ImproveAdviceWithUserFeedbackInput - The input type for the improveAdviceWithUserFeedback function.
 * - ImproveAdviceWithUserFeedbackOutput - The return type for the improveAdviceWithUserFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ImproveAdviceWithUserFeedbackInputSchema = z.object({
  advice: z.string().describe('The advice given to the user.'),
  feedback: z.string().describe('The user feedback on the advice.'),
  weatherData: z.string().describe('The weather data used to generate the advice.'),
  trafficData: z.string().describe('The traffic data used to generate the advice.'),
  userQuestion: z.string().describe('The original question asked by the user.'),
});
export type ImproveAdviceWithUserFeedbackInput = z.infer<
  typeof ImproveAdviceWithUserFeedbackInputSchema
>;

const ImproveAdviceWithUserFeedbackOutputSchema = z.object({
  improvedAdvice: z.string().describe('The improved advice based on the feedback.'),
});
export type ImproveAdviceWithUserFeedbackOutput = z.infer<
  typeof ImproveAdviceWithUserFeedbackOutputSchema
>;

export async function improveAdviceWithUserFeedback(
  input: ImproveAdviceWithUserFeedbackInput
): Promise<ImproveAdviceWithUserFeedbackOutput> {
  return improveAdviceWithUserFeedbackFlow(input);
}

const prompt = ai.definePrompt({
  name: 'improveAdviceWithUserFeedbackPrompt',
  input: {schema: ImproveAdviceWithUserFeedbackInputSchema},
  output: {schema: ImproveAdviceWithUserFeedbackOutputSchema},
  prompt: `You are an AI assistant that improves advice based on user feedback.

  Original Question: {{{userQuestion}}}
  Original Advice: {{{advice}}}
  Feedback: {{{feedback}}}
  Weather Data: {{{weatherData}}}
  Traffic Data: {{{trafficData}}}

  Improve the advice based on the feedback, weather data and traffic data, making it funnier and more relevant.
  Make sure the advice is still short, comic and slightly sarcastic.
  Give me only the improved advice, without any additional information.
  `,
});

const improveAdviceWithUserFeedbackFlow = ai.defineFlow(
  {
    name: 'improveAdviceWithUserFeedbackFlow',
    inputSchema: ImproveAdviceWithUserFeedbackInputSchema,
    outputSchema: ImproveAdviceWithUserFeedbackOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
