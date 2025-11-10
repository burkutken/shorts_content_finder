'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { Calendar as CalendarIcon, Loader2, WandSparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import {
  generateTechTokContent,
  type TechTokOutput,
} from '@/ai/flows/techtok-generation';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/header';
import Footer from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function TechTokPage() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TechTokOutput | null>(null);
  const { toast } = useToast();

  const handleGenerate = async () => {
    if (!date) {
      toast({
        title: 'No Date Selected',
        description: 'Please select a date to generate content.',
        variant: 'destructive',
      });
      return;
    }
    setIsLoading(true);
    setResult(null);
    try {
      const formattedDate = format(date, 'MMMM do, yyyy');
      const response = await generateTechTokContent({ date: formattedDate });
      setResult(response);
    } catch (error: any) {
      console.error('Content generation failed:', error);
      if (error?.message && (error.message.includes('503') || error.message.toLowerCase().includes('overloaded'))) {
        toast({
          title: 'AI Model Overloaded',
          description: 'The content generator is busy right now. Please try again in a few moments.',
          variant: 'destructive',
        });
      } else {
        toast({
          title: 'Generation Failed',
          description: 'Could not generate content. Please try again later.',
          variant: 'destructive',
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background font-body text-foreground">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tighter font-headline uppercase">
              TechTokTube Content Generator
            </h2>
            <p className="text-muted-foreground">
              Generate daily historical tech content for your social media.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 p-4 border-4 border-black bg-card">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={'outline'}
                  className={cn(
                    'w-full sm:w-[280px] justify-start text-left font-bold uppercase border-2 border-black',
                    !date && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {date ? format(date, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 border-2 border-black">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <Button
              onClick={handleGenerate}
              disabled={isLoading}
              className="w-full sm:w-auto font-bold uppercase border-2 border-black"
            >
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <WandSparkles className="mr-2 h-4 w-4" />
              )}
              Generate Content
            </Button>
          </div>

          {result && (
            <div className="space-y-6">
                 <h3 className="text-2xl font-bold font-headline uppercase text-center">
                    Content for {result.date}
                </h3>
              {result.events.map((event, index) => (
                <Card key={index} className="border-4 border-black">
                  <CardHeader>
                    <CardTitle className="font-headline uppercase font-bold text-2xl">
                      {event.headline_fact}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                        <p className="font-bold uppercase text-sm text-muted-foreground">Date</p>
                        <p>{event.date_year}</p>
                    </div>
                     <div>
                        <p className="font-bold uppercase text-sm text-muted-foreground">Summary</p>
                        <p>{event.body_text_summary}</p>
                    </div>
                     <div>
                        <p className="font-bold uppercase text-sm text-muted-foreground">Visual Suggestion</p>
                        <p>{event.visual_suggestion}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
