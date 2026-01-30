'use client';

import { useState, useTransition } from 'react';
import { Loader2, ThumbsDown, ThumbsUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Textarea } from '../ui/textarea';

type AdviceCardProps = {
  advice: string | null;
  isLoading: boolean;
  onFeedbackSubmit: (feedback: string) => void;
};

export default function AdviceCard({
  advice,
  isLoading,
  onFeedbackSubmit,
}: AdviceCardProps) {
  const [showFeedbackForm, setShowFeedbackForm] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isFeedbackPending, startFeedbackTransition] = useTransition();

  const handleFeedback = () => {
    setShowFeedbackForm(true);
  };
  
  const handleSubmit = () => {
    startFeedbackTransition(() => {
        onFeedbackSubmit(feedback);
        setShowFeedbackForm(false);
        setFeedback('');
    });
  }

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">
          Conselho do Dia
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        ) : (
          advice && (
            <Collapsible open={showFeedbackForm} onOpenChange={setShowFeedbackForm}>
              <p className="text-lg italic text-foreground/90">"{advice}"</p>
              
              {!showFeedbackForm && (
                <div className="mt-4 flex items-center justify-end space-x-2">
                   <span className="text-sm text-muted-foreground">Isso foi útil?</span>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleFeedback} aria-label="Gostei">
                      <ThumbsUp className="h-5 w-5" />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleTrigger asChild>
                    <Button variant="ghost" size="icon" onClick={handleFeedback} aria-label="Pode melhorar">
                      <ThumbsDown className="h-5 w-5" />
                    </Button>
                  </CollapsibleTrigger>
                </div>
              )}

              <CollapsibleContent className="mt-4 space-y-4">
                <Textarea 
                    placeholder="Como podemos melhorar este conselho?"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                />
                <div className="flex justify-end space-x-2">
                    <Button variant="ghost" onClick={() => setShowFeedbackForm(false)}>Cancelar</Button>
                    <Button onClick={handleSubmit} disabled={isFeedbackPending || feedback.length < 5}>
                        {isFeedbackPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Enviar Feedback
                    </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )
        )}
      </CardContent>
    </Card>
  );
}
