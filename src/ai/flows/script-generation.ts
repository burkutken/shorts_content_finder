'use server';

/**
 * @fileOverview An AI flow to break down a raw script idea into structured sections.
 *
 * - generateScriptSections - A function that handles the script section generation.
 * - GenerateScriptSectionsInput - The input type for the generateScriptSections function.
 * - GenerateScriptSectionsOutput - The return type for the generateScriptSections function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateScriptSectionsInputSchema = z.object({
  scriptIdea: z.string().describe('The raw, unstructured idea or content for a short-form video script.'),
  topic: z.string().describe('The overall topic of the video, providing context for the AI.'),
});
export type GenerateScriptSectionsInput = z.infer<typeof GenerateScriptSectionsInputSchema>;

const GenerateScriptSectionsOutputSchema = z.object({
  hook: z.string().describe("A 1-2 sentence attention-grabbing hook for the beginning of the video."),
  coreContent: z.string().describe("The main body of the script, delivering the primary message or story."),
  climax: z.string().describe("The most exciting or impactful part of the video."),
  cta: z.string().describe("A call to action, prompting the viewer to do something (e.g., like, follow, comment)."),
  wrapUp: z.string().describe("A brief concluding sentence or phrase to end the video."),
});
export type GenerateScriptSectionsOutput = z.infer<typeof GenerateScriptSectionsOutputSchema>;

export async function generateScriptSections(input: GenerateScriptSectionsInput): Promise<GenerateScriptSectionsOutput> {
  return generateScriptSectionsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateScriptSectionsPrompt',
  input: { schema: GenerateScriptSectionsInputSchema },
  output: { schema: GenerateScriptSectionsOutputSchema },
  prompt: `You are an expert short-form video scriptwriter. Your task is to take a raw "brain dump" of ideas and structure it into a compelling script for a short video (like a YouTube Short or TikTok).

The video is about: {{{topic}}}

Here is the raw content from the user:
---
{{{scriptIdea}}}
---

Analyze the raw content and break it down into the following distinct sections. Be concise and focus on creating engaging content for a short-form video format.

1.  **Hook**: An attention-grabbing opening (1-2 sentences).
2.  **Core Content**: The main information or story.
3.  **Climax**: The peak of the story or the most surprising fact.
4.  **Call to Action (CTA)**: What the viewer should do next.
5.  **Wrap-up**: A quick, memorable closing.

Fill out the corresponding fields in the output JSON.
`,
});

const generateScriptSectionsFlow = ai.defineFlow(
  {
    name: 'generateScriptSectionsFlow',
    inputSchema: GenerateScriptSectionsInputSchema,
    outputSchema: GenerateScriptSectionsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
