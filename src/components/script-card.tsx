'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { deleteScript } from '@/lib/actions';
import type { Script } from '@/lib/types';
import { format } from 'date-fns';
import {
  Edit,
  Trash2,
  Copy,
  Download,
  MoreVertical,
  Clock,
  Mic,
  Tag,
  Book,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion';

type ScriptCardProps = {
  script: Script;
  onEdit: (script: Script) => void;
};

export default function ScriptCard({ script, onEdit }: ScriptCardProps) {
  const { toast } = useToast();

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(script, null, 2));
    toast({
      title: 'Copied to Clipboard',
      description: 'Script JSON has been copied.',
    });
  };

  const handleExportJson = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(script, null, 2)
    )}`;
    const link = document.createElement('a');
    link.href = jsonString;
    link.download = `${script.title.replace(/\s+/g, '_').toLowerCase()}.json`;
    link.click();
    toast({
      title: 'Exporting JSON',
      description: 'Your download has started.',
    });
  };
  
  const handleDelete = async () => {
    try {
      await deleteScript(script.id);
      toast({
        title: 'Script Deleted',
        description: `"${script.title}" has been removed.`,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete script.',
        variant: 'destructive',
      });
    }
  };

  const audioSections = [
    { label: 'Hook', audio: script.hookAudio },
    { label: 'Core Content', audio: script.coreContentAudio },
    { label: 'Climax', audio: script.climaxAudio },
    { label: 'CTA', audio: script.ctaAudio },
    { label: 'Wrap-up', audio: script.wrapUpAudio },
    { label: 'Notes', audio: script.notesAudio },
  ].filter(section => section.audio);

  return (
    <Card className="border-4 border-black flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="font-headline uppercase font-bold text-2xl pr-4">
            {script.title}
          </CardTitle>
          <AlertDialog>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="flex-shrink-0">
                  <MoreVertical />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="border-2 border-black">
                <DropdownMenuItem
                  onClick={() => onEdit(script)}
                  className="font-bold uppercase"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  <span>Edit</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleCopyJson}
                  className="font-bold uppercase"
                >
                  <Copy className="mr-2 h-4 w-4" />
                  <span>Copy JSON</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={handleExportJson}
                  className="font-bold uppercase"
                >
                  <Download className="mr-2 h-4 w-4" />
                  <span>Export JSON</span>
                </DropdownMenuItem>
                <AlertDialogTrigger asChild>
                  <DropdownMenuItem className="text-destructive font-bold uppercase focus:bg-destructive/20 focus:text-destructive">
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </AlertDialogTrigger>
              </DropdownMenuContent>
            </DropdownMenu>
            <AlertDialogContent className="border-4 border-black">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-headline uppercase font-bold">Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the script
                  "{script.title}".
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel className="font-bold uppercase border-2 border-black">Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-bold uppercase border-2 border-black">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        <CardDescription className="text-muted-foreground pt-2">
          Created on {format(script.createdAt, 'MMM d, yyyy')}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow space-y-4">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary" className="border-2 border-black font-bold uppercase">
            <Tag className="mr-2 h-4 w-4" /> {script.contentType}
          </Badge>
          <Badge variant="secondary" className="border-2 border-black font-bold uppercase">
            <Clock className="mr-2 h-4 w-4" /> {script.duration}
          </Badge>
          <Badge variant="secondary" className="border-2 border-black font-bold uppercase">
            <Mic className="mr-2 h-4 w-4" /> {script.voice}
          </Badge>
        </div>
        <div className="space-y-2 text-sm">
          <p className="flex items-center">
            <b className="font-bold uppercase mr-2 shrink-0">Topic:</b>
            <span className="truncate">{script.topic}</span>
          </p>
          {script.source && (
            <p className="flex items-center">
              <b className="font-bold uppercase mr-2 shrink-0">Source:</b>
              <span className="truncate">{script.source}</span>
            </p>
          )}
        </div>
        
        {audioSections.length > 0 && (
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="font-bold uppercase text-sm">View Audio Clips</AccordionTrigger>
              <AccordionContent>
                <div className="space-y-4 pt-2">
                  {audioSections.map(({ label, audio }) => (
                    <div key={label}>
                      <p className="text-xs font-bold uppercase text-muted-foreground">{label}</p>
                      <audio controls src={audio} className="w-full h-10 mt-1" />
                    </div>
                  ))}
                </div>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        )}

      </CardContent>
      <CardFooter>
        <Button onClick={() => onEdit(script)} variant="outline" className="w-full font-bold uppercase border-2 border-black">
          <Book className="mr-2 h-4 w-4" /> View & Edit Details
        </Button>
      </CardFooter>
    </Card>
  );
}
