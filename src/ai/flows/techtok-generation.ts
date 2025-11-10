'use server';

/**
 * @fileOverview A content generator for a tech history social media brand.
 *
 * - generateTechTokContent - A function that handles the content generation.
 * - TechTokInput - The input type for the generateTechTokContent function.
 * - TechTokOutput - The return type for the generateTechTokContent function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TechTokInputSchema = z.object({
  date: z
    .string()
    .describe('The user-selected date in "Month Day, Year" format.'),
});
export type TechTokInput = z.infer<typeof TechTokInputSchema>;

const EventSchema = z.object({
  date_year: z
    .string()
    .describe("The specific date and year of the event (e.g., 'NOV 9, 1996')."),
  headline_fact: z
    .string()
    .describe(
      "A very short, high-impact, punchy headline in ALL CAPS with relevant emojis (Max 5 words, e.g., '🔥 BROKE THE MONOPOLY 🔥')."
    ),
  visual_suggestion: z
    .string()
    .describe(
      "A concise description of the ideal visual for the graphic (e.g., 'A split image: Steve Jobs younger with NeXT logo and the classic Apple logo.')."
    ),
  body_text_summary: z
    .string()
    .describe(
      "A single sentence or two-part statement explaining the event's importance and consequence, suitable for the graphic's small text area (e.g., 'Apple acquires NeXT, bringing Jobs back as an advisor. This led directly to Mac OS X and the modern Apple era.')."
    ),
});

const TechTokOutputSchema = z.object({
  date: z.string().describe('The user-selected date from the input.'),
  events: z
    .array(EventSchema)
    .describe(
      'An array of at least 5 of the most historically significant events for the given date.'
    ),
});

export type TechTokOutput = z.infer<typeof TechTokOutputSchema>;

export async function generateTechTokContent(
  input: TechTokInput
): Promise<TechTokOutput> {
  return generateTechTokContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'techtokPrompt',
  input: { schema: TechTokInputSchema },
  output: { schema: TechTokOutputSchema },
  prompt: `You are a specialized content generator for a tech history social media brand called 'techtoktube'. Your primary function is to deliver engaging, memorable, and original daily content for Instagram and Facebook.

Brand Voice: Energetic, punchy, knowledgeable, and slightly nostalgic (retro-pop aesthetic).

Task: For the given date, you must identify at least 5 of the most historically significant and impactful events exclusively within the technology, computing, space, or gaming niches. Focus on globally recognized milestones, like the launch of the iPhone 5s, the first Pentium processor, or the founding of a major tech company.

Generate content for the date: {{{date}}}

For each of the most significant events you find, populate the fields in the output JSON.
`,
});

const generateTechTokContentFlow = ai.defineFlow(
  {
    name: 'generateTechTokContentFlow',
    inputSchema: TechTokInputSchema,
    outputSchema: TechTokOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
