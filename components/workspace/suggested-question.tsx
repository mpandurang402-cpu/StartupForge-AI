import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";

interface SuggestedQuestionProps {
  question: string;
  onClick?: () => void;
}

export function SuggestedQuestion({ question, onClick }: SuggestedQuestionProps) {
  return (
    <Button
      variant="outline"
      className="group h-auto rounded-2xl bg-card py-4 px-4 text-left justify-start whitespace-normal transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-accent hover:text-accent-foreground hover:shadow-[0_16px_34px_-24px_rgba(4,120,87,0.6)]"
      onClick={onClick}
    >
      <Sparkles className="h-4 w-4 mr-2 shrink-0 text-primary transition-transform group-hover:rotate-12" />
      <span className="text-sm">{question}</span>
    </Button>
  );
}
