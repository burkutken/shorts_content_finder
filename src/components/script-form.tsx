'use client';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useState } from 'react';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { addScript, updateScript } from '@/lib/actions';
import { SCRIPT_TYPES, TONES, VOICES, SCRIPT_DURATIONS } from '@/lib/constants';
import type { Script } from '@/lib/types';
import { scriptSchema } from '@/lib/types';
import { Loader2, WandSparkles, Mic, Bot } from 'lucide-react';
import { generateSsml } from '@/ai/flows/ssml-generation';
import { generateSpeech } from '@/ai/flows/tts-generation';
import { generateScriptSections } from '@/ai/flows/script-generation';
import { generateLongformScriptSections } from '@/ai/flows/longform-script-generation';
import SsmlDialog from './ssml-dialog';

type ScriptFormProps = {
  onClose: () => void;
  existingScript?: Script | null;
  durationOptions?: string[];
  defaultDuration?: string;
  formType: 'short' | 'long';
};

type FormData = z.infer<typeof scriptSchema>;

const sectionFields = ['hook', 'coreContent', 'climax', 'cta', 'wrapUp', 'notes'] as const;
type SectionField = (typeof sectionFields)[number];
const audioFields: Record<SectionField, keyof FormData> = {
  hook: 'hookAudio',
  coreContent: 'coreContentAudio',
  climax: 'climaxAudio',
  cta: 'ctaAudio',
  wrapUp: 'wrapUpAudio',
  notes: 'notesAudio',
};

export default function ScriptForm({ 
  onClose, 
  existingScript, 
  durationOptions = SCRIPT_DURATIONS,
  defaultDuration = SCRIPT_DURATIONS[0],
  formType,
}: ScriptFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingSections, setIsGeneratingSections] = useState(false);
  const [ssmlLoading, setSsmlLoading] = useState<SectionField | null>(null);
  const [ssmlResult, setSsmlResult] = useState<{ title: string; content: string } | null>(null);
  const [audioLoading, setAudioLoading] = useState<SectionField | null>(null);

  const form = useForm<FormData>({
    resolver: zodResolver(scriptSchema),
    defaultValues: existingScript
      ? {
          ...existingScript,
        }
      : {
          title: '',
          topic: '',
          contentType: SCRIPT_TYPES[0],
          source: '',
          keyFacts: '',
          duration: defaultDuration,
          tone: TONES[0],
          voice: VOICES[0],
          brainDump: '',
          hook: '',
          coreContent: '',
          climax: '',
          cta: '',
          wrapUp: '',
          notes: '',
        },
  });

  const audioSrcs = {
    hook: form.watch('hookAudio'),
    coreContent: form.watch('coreContentAudio'),
    climax: form.watch('climaxAudio'),
    cta: form.watch('ctaAudio'),
    wrapUp: form.watch('wrapUpAudio'),
    notes: form.watch('notesAudio'),
  };

  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    try {
      if (existingScript) {
        await updateScript(existingScript.id, data);
        toast({
          title: 'Script Updated',
          description: `"${data.title}" has been saved.`,
        });
      } else {
        await addScript(data);
        toast({
          title: 'Script Created',
          description: `"${data.title}" has been added.`,
        });
      }
      onClose();
    } catch (error) {
      console.error(error);
      toast({
        title: 'Error',
        description: 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGenerateSections = async () => {
    const brainDump = form.getValues('brainDump');
    const topic = form.getValues('topic');
    if (!brainDump) {
      toast({ title: 'Brain Dump is empty', description: 'Please write your ideas before generating sections.', variant: 'destructive' });
      return;
    }
    setIsGeneratingSections(true);
    try {
      const result =
        formType === 'long'
          ? await generateLongformScriptSections({ scriptIdea: brainDump, topic })
          : await generateScriptSections({ scriptIdea: brainDump, topic });

      form.setValue('hook', result.hook);
      form.setValue('coreContent', result.coreContent);
      form.setValue('climax', result.climax);
      form.setValue('cta', result.cta);
      form.setValue('wrapUp', result.wrapUp);
      toast({ title: 'Script Sections Generated', description: 'The script sections have been populated from your brain dump.' });
    } catch (error) {
      console.error("Script Section Generation failed:", error);
      toast({ title: 'Generation Failed', description: 'Could not generate script sections. Please try again.', variant: 'destructive' });
    } finally {
      setIsGeneratingSections(false);
    }
  };


  const handleGenerateSsml = async (section: SectionField, title: string) => {
    const content = form.getValues(section);
    const voice = form.getValues('voice');
    if (!content) {
      toast({
        title: 'Section is empty',
        description: 'Please write some content before generating SSML.',
        variant: 'destructive',
      });
      return;
    }
    setSsmlLoading(section);
    try {
      const result = await generateSsml({ scriptSection: content, voice });
      setSsmlResult({ title, content: result.ssmlText });
    } catch (error) {
      console.error('SSML Generation failed:', error);
      toast({
        title: 'SSML Generation Failed',
        description: 'Could not generate SSML. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSsmlLoading(null);
    }
  };

  const handleGenerateAudio = async (section: SectionField) => {
    const content = form.getValues(section);
    const voice = form.getValues('voice');
    if (!content) {
      toast({
        title: 'Section is empty',
        description: 'Please write some content before generating audio.',
        variant: 'destructive',
      });
      return;
    }
    setAudioLoading(section);
    try {
      // 1. Generate SSML
      const ssmlResult = await generateSsml({ scriptSection: content, voice });

      // 2. Generate Speech from SSML
      const speechResult = await generateSpeech({ ssml: ssmlResult.ssmlText, voice });

      const audioField = audioFields[section];
      form.setValue(audioField, speechResult.audio);
    } catch (error) {
      console.error('Audio Generation failed:', error);
      toast({
        title: 'Audio Generation Failed',
        description: 'Could not generate audio. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setAudioLoading(null);
    }
  };

  const renderSection = (name: SectionField, label: string, description: string) => {
    const audioField = audioFields[name];
    const audioSrc = form.watch(audioField);
    return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex justify-between items-center">
            <FormLabel className="uppercase font-bold text-lg">{label}</FormLabel>
            <div className="flex gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-2 border-black"
                onClick={() => handleGenerateAudio(name)}
                disabled={!!audioLoading || !!ssmlLoading || isGeneratingSections}
              >
                {audioLoading === name ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Mic className="mr-2 h-4 w-4" />
                )}
                Generate Audio
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="border-2 border-black"
                onClick={() => handleGenerateSsml(name, label)}
                disabled={!!ssmlLoading || !!audioLoading || isGeneratingSections}
              >
                {ssmlLoading === name ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <WandSparkles className="mr-2 h-4 w-4" />
                )}
                View SSML
              </Button>
            </div>
          </div>
          <FormDescription>{description}</FormDescription>
          <FormControl>
            <Textarea
              placeholder={`Enter the ${label.toLowerCase()}...`}
              className="border-2 border-black min-h-[120px]"
              {...field}
              onChange={(e) => {
                field.onChange(e);
                // Clear audio if content changes
                if (form.getValues(audioField)) {
                  form.setValue(audioField, undefined);
                }
              }}
            />
          </FormControl>
          <FormMessage />
          {audioSrc && (
            <div className="pt-2">
              <audio controls src={audioSrc} className="w-full" />
            </div>
          )}
        </FormItem>
      )}
    />
  )};

  return (
    <>
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-8 border-4 border-black p-6 md:p-10 bg-card"
        >
          <h2 className="text-3xl font-bold font-headline uppercase border-b-4 border-black pb-4">
            {existingScript ? 'Edit Script' : 'New Script'}
          </h2>

          {/* --- Metadata --- */}
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase font-bold">Title*</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., The Weirdest Animal You've Never Heard Of"
                      className="border-2 border-black"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="topic"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase font-bold">Topic*</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="e.g., Fun Facts, Science, History"
                      className="border-2 border-black"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <FormField
                control={form.control}
                name="contentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold">Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-2 border-black">
                          <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="border-2 border-black">
                        {SCRIPT_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold">Duration</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-2 border-black">
                          <SelectValue placeholder="Select a duration" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="border-2 border-black">
                        {durationOptions.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="tone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold">Tone</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-2 border-black">
                          <SelectValue placeholder="Select a tone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="border-2 border-black">
                        {TONES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="voice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="uppercase font-bold">Voice</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="border-2 border-black">
                          <SelectValue placeholder="Select a voice" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="border-2 border-black">
                        {VOICES.map((v) => (
                          <SelectItem key={v} value={v}>
                            {v}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="source"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase font-bold">Source URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="https://example.com/source-article"
                      className="border-2 border-black"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="keyFacts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="uppercase font-bold">Key Facts</FormLabel>
                  <FormDescription>One key fact per line.</FormDescription>
                  <FormControl>
                    <Textarea
                      placeholder="The animal is called a Pink Fairy Armadillo.&#10;It's the smallest species of armadillo."
                      className="border-2 border-black"
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          {/* --- Brain Dump --- */}
          <div className="space-y-2 border-t-4 border-b-4 border-black border-dashed py-8">
             <FormField
                control={form.control}
                name="brainDump"
                render={({ field }) => (
                  <FormItem>
                    <div className="flex justify-between items-center">
                        <FormLabel className="uppercase font-bold text-lg">Brain Dump</FormLabel>
                        <Button type="button" size="sm" className="border-2 border-black" onClick={handleGenerateSections} disabled={isGeneratingSections}>
                            {isGeneratingSections ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Bot className="mr-2 h-4 w-4" />}
                            Generate Sections
                        </Button>
                    </div>
                    <FormDescription>
                      Drop all your unstructured thoughts, ideas, or raw content here. The AI will analyze it and structure it into the sections below.
                    </FormDescription>
                    <FormControl>
                      <Textarea
                        placeholder="Start typing your script ideas here..."
                        className="border-2 border-black min-h-[150px] bg-muted/20"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
          </div>

          {/* --- Script Sections --- */}
          <div className="space-y-8">
            {renderSection('hook', 'Hook', "The first 3 seconds. Grab the viewer's attention.")}
            {renderSection(
              'coreContent',
              'Core Content',
              'The main body of the video. Deliver the value.'
            )}
            {renderSection(
              'climax',
              'Climax',
              'The peak of the story or the most impactful moment.'
            )}
            {renderSection(
              'cta',
              'Call to Action',
              'What you want the viewer to do next (e.g., subscribe, comment).'
            )}
            {renderSection('wrapUp', 'Wrap-up', 'A quick concluding sentence or two.')}
          </div>

          {/* --- Production Notes --- */}
          {renderSection(
            'notes',
            'Production Notes',
            'Ideas for visuals, B-roll, on-screen text, music, etc.'
          )}

          <div className="flex justify-end gap-4 pt-8">
            <Button
              type="button"
              variant="outline"
              className="font-bold uppercase border-2 border-black"
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || isGeneratingSections || audioLoading !== null} className="font-bold uppercase border-2 border-black">
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {existingScript ? 'Save Changes' : 'Create Script'}
            </Button>
          </div>
        </form>
      </Form>
      <SsmlDialog result={ssmlResult} onOpenChange={() => setSsmlResult(null)} />
    </>
  );
}