'use server';

/**
 * @fileOverview A tool that generates SSML (Speech Synthesis Markup Language) text for a selected section of the script.
 *
 * - generateSsml - A function that handles the SSML generation process.
 * - GenerateSsmlInput - The input type for the generateSsml function.
 * - GenerateSsmlOutput - The return type for the generateSsml function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSsmlInputSchema = z.object({
  scriptSection: z.string().describe('The script section to convert to SSML.'),
  voice: z.string().describe('The voice to use for the SSML.'),
});
export type GenerateSsmlInput = z.infer<typeof GenerateSsmlInputSchema>;

const GenerateSsmlOutputSchema = z.object({
  ssmlText: z.string().describe('The SSML text for the script section.'),
});
export type GenerateSsmlOutput = z.infer<typeof GenerateSsmlOutputSchema>;

export async function generateSsml(input: GenerateSsmlInput): Promise<GenerateSsmlOutput> {
  return generateSsmlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSsmlPrompt',
  input: {schema: GenerateSsmlInputSchema},
  output: {schema: GenerateSsmlOutputSchema},
  prompt: `You are an expert in creating SSML (Speech Synthesis Markup Language) text for voice synthesis applications.

  Convert the following script section to SSML text, using the specified voice.

  Script Section: {{{scriptSection}}}
  Voice: {{{voice}}}

  Ensure the SSML is well-formatted and includes the appropriate tags for the specified voice.
  Return only the SSML text.
  `,
});

const generateSsmlFlow = ai.defineFlow(
  {
    name: 'generateSsmlFlow',
    inputSchema: GenerateSsmlInputSchema,
    outputSchema: GenerateSsmlOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
