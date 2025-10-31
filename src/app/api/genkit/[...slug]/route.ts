import {nextHandler} from '@genkit-ai/next';
import '@/ai/flows/ssml-generation';
import '@/ai/flows/tts-generation';
import '@/ai/flows/script-generation';

export const {GET, POST} = nextHandler();
