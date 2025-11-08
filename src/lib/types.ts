import { z } from 'zod';

export const scriptSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  topic: z.string().min(1, 'Topic is required.'),
  contentType: z.string(),
  source: z.string().url().or(z.literal('')).optional(),
  keyFacts: z.string().optional(),
  duration: z.string(),
  tone: z.string(),
  voice: z.string(),
  brainDump: z.string().optional(),
  hook: z.string().optional(),
  coreContent: z.string().optional(),
  climax: z.string().optional(),
  cta: z.string().optional(),
  wrapUp: z.string().optional(),
  notes: z.string().optional(),
  // Audio fields
  hookAudio: z.string().url().optional(),
  coreContentAudio: z.string().url().optional(),
  climaxAudio: z.string().url().optional(),
  ctaAudio: z.string().url().optional(),
  wrapUpAudio: z.string().url().optional(),
  notesAudio: z.string().url().optional(),
});


export type Script = z.infer<typeof scriptSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};
