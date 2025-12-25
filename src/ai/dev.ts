import { config } from 'dotenv';
config();

import '@/ai/flows/ssml-generation.ts';
import '@/ai/flows/tts-generation.ts';
import '@/ai/flows/script-generation.ts';
import '@/ai/flows/techtok-generation.ts';
import '@/ai/flows/longform-script-generation.ts';
