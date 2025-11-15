'use server';

/**
 * @fileOverview An AI flow to break down a raw script idea into detailed, long-form video sections.
 *
 * - generateLongformScriptSections - A function that handles the script section generation for long-form content.
 * - GenerateLongformScriptSectionsInput - The input type for the function.
 * - GenerateLongformScriptSectionsOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateLongformScriptSectionsInputSchema = z.object({
  scriptIdea: z.string().describe('The raw, unstructured idea or content for a long-form video script.'),
  topic: z.string().describe('The overall topic of the video, providing context for the AI.'),
});
export type GenerateLongformScriptSectionsInput = z.infer<typeof GenerateLongformScriptSectionsInputSchema>;

const GenerateLongformScriptSectionsOutputSchema = z.object({
  hook: z.string().describe("A compelling, multi-sentence hook (around 50-100 words) to draw the viewer in."),
  coreContent: z.string().describe("The detailed main body of the script (at least 1000-1500 words), delivering the primary message, story, or arguments with depth and supporting details."),
  climax: z.string().describe("The most exciting or impactful part of the video, built up over several paragraphs (around 200-300 words)."),
  cta: z.string().describe("A call to action, prompting the viewer to do something (e.g., like, subscribe, check out a link)."),
  wrapUp: z.string().describe("A concluding section (around 100-150 words) to summarize the key points and end the video on a memorable note."),
});
export type GenerateLongformScriptSectionsOutput = z.infer<typeof GenerateLongformScriptSectionsOutputSchema>;

export async function generateLongformScriptSections(input: GenerateLongformScriptSectionsInput): Promise<GenerateLongformScriptSectionsOutput> {
  return generateLongformScriptSectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateLongformScriptSectionsPrompt',
  input: { schema: GenerateLongformScriptSectionsInputSchema },
  output: { schema: GenerateLongformScriptSectionsOutputSchema },
  prompt: `You are an expert long-form video scriptwriter, specializing in creating engaging and detailed scripts for YouTube videos in the 12-40 minute range. Your task is to take a raw "brain dump" of ideas and structure it into a comprehensive script. The total word count should be between 1500 and 2000 words.

The video is about: {{{topic}}}

Here is the raw content from the user:
---
{{{scriptIdea}}}
---

Analyze the raw content and expand upon it to create the following distinct sections. Be detailed, thorough, and structure the content for a long-form narrative.

1.  **Hook**: A compelling opening (around 50-100 words) that grabs the viewer's attention and sets up the topic.
2.  **Core Content**: The main body of the script. This should be very detailed, well-structured, and constitute the bulk of the video's content (at least 1000-1500 words). Break it down into logical sub-topics and expand on the user's ideas.
3.  **Climax**: The peak of the story or the most surprising/impactful moment. This should be a well-developed section (around 200-300 words).
4.  **Call to Action (CTA)**: What the viewer should do next (e.g., subscribe, comment, watch another video).
5.  **Wrap-up**: A concluding summary (around 100-150 words) that provides a satisfying close to the video.

Fill out the corresponding fields in the output JSON with the detailed, expanded content.
`,
});

const generateLongformScriptSectionsFlow = ai.defineFlow(
  {
    name: 'generateLongformScriptSectionsFlow',
    inputSchema: GenerateLongformScriptSectionsInputSchema,
    outputSchema: GenerateLongformScriptSectionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);