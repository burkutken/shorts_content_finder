'use client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Copy } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SsmlDialogProps {
  result: { title: string, content: string } | null;
  onOpenChange: (open: boolean) => void;
}

export default function SsmlDialog({ result, onOpenChange }: SsmlDialogProps) {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(!!result);
  }, [result]);

  const handleCopy = () => {
    if (result?.content) {
      navigator.clipboard.writeText(result.content);
      toast({
        title: 'Copied to Clipboard',
        description: 'SSML content has been copied.',
      });
    }
  };

  if (!result) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl border-4 border-black">
        <DialogHeader>
          <DialogTitle className="font-headline uppercase font-bold text-2xl">
            Generated SSML for "{result.title}"
          </DialogTitle>
          <DialogDescription>
            You can copy the Speech Synthesis Markup Language (SSML) below.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <Textarea
            readOnly
            value={result.content}
            className="min-h-[250px] font-mono bg-muted/50 border-2 border-black"
          />
          <Button onClick={handleCopy} className="w-full font-bold uppercase border-2 border-black">
            <Copy className="mr-2 h-4 w-4" />
            Copy SSML
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
