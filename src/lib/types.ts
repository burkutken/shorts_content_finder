import { z } from 'zod';

export const scriptSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  topic: z.string().min(1, 'Topic is required.'),
  contentType: z.string(),
  source: z.string().url().or(z.literal('')),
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
}).refine(data => {
    // If a field is an empty string, convert it to undefined so it is omitted by Firestore
    for (const key in data) {
        if (data[key as keyof typeof data] === '') {
            (data as any)[key] = undefined;
        }
    }
    return true;
});


export type Script = z.infer<typeof scriptSchema> & {
  id: string;
  createdAt: Date;
  updatedAt: Date;
};
