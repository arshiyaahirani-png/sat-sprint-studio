import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Part5StudioAndAgent } from '@/components/Part5StudioAndAgent';

interface TutorDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function TutorDrawer({ open, onOpenChange }: TutorDrawerProps) {
  const [question, setQuestion] = useState('');

  useEffect(() => {
    const receiveQuestion = (event: Event) => {
      const prompt = (event as CustomEvent<{ prompt?: string }>).detail?.prompt;
      if (!prompt) return;
      setQuestion(prompt);
      onOpenChange(true);
    };
    window.addEventListener('sat-sprint:tutor-question', receiveQuestion);
    return () => window.removeEventListener('sat-sprint:tutor-question', receiveQuestion);
  }, [onOpenChange]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="tutor-dialog">
        <DialogTitle className="sr-only">Ask the SAT Tutor</DialogTitle>
        <DialogDescription className="sr-only">Choose Mira or Quackers for SAT help.</DialogDescription>
        <Part5StudioAndAgent initialQuestion={question} />
      </DialogContent>
    </Dialog>
  );
}
