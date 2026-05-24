'use server';
/**
 * @fileOverview An AI agent for parsing informal notes into structured tasks.
 *
 * - aiTaskParser - A function that handles the parsing of informal notes into structured tasks.
 * - AITaskParserInput - The input type for the aiTaskParser function.
 * - AITaskParserOutput - The return type for the aiTaskParser function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AITaskParserInputSchema = z.object({
  notes: z
    .string()
    .describe('A list of informal notes or tasks provided by the user.'),
});
export type AITaskParserInput = z.infer<typeof AITaskParserInputSchema>;

const AITaskParserOutputSchema = z.object({
  tasks: z
    .array(
      z.object({
        task: z.string().describe('The description of the structured task.'),
        deadline: z
          .string()
          .nullable()
          .describe(
            'The deadline for the task, if specified in the notes. Format as "YYYY-MM-DD" if possible, otherwise keep original or null.'
          ),
        category: z
          .string()
          .describe(
            'A category for the task (e.g., "Work", "Personal", "Shopping", "Learning", "Health", "Home").'
          ),
      })
    )
    .describe('An array of structured tasks parsed from the notes.'),
});
export type AITaskParserOutput = z.infer<typeof AITaskParserOutputSchema>;

export async function aiTaskParser(
  input: AITaskParserInput
): Promise<AITaskParserOutput> {
  return aiTaskParserFlow(input);
}

const aiTaskParserPrompt = ai.definePrompt({
  name: 'aiTaskParserPrompt',
  input: { schema: AITaskParserInputSchema },
  output: { schema: AITaskParserOutputSchema },
  prompt: `You are an intelligent task parsing assistant. Your goal is to take a list of informal notes or tasks and convert them into a structured JSON array of tasks.

For each task, extract the following information:
-   **task**: The main description of the task.
-   **deadline**: If a specific date or time is mentioned (e.g., "tomorrow", "next week", "on 2023-12-31"), convert it into a "YYYY-MM-DD" format if possible, or keep the original wording if it's a general timeframe. If no deadline is given, set this to null.
-   **category**: Assign a suitable category such as "Work", "Personal", "Shopping", "Learning", "Health", or "Home" based on the content of the task.

Informal Notes:
{{{notes}}}

Please provide the output strictly in JSON format, adhering to the schema provided.
`,
});

const aiTaskParserFlow = ai.defineFlow(
  {
    name: 'aiTaskParserFlow',
    inputSchema: AITaskParserInputSchema,
    outputSchema: AITaskParserOutputSchema,
  },
  async (input) => {
    const { output } = await aiTaskParserPrompt(input);
    return output!;
  }
);
