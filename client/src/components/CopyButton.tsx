import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function CopyButton({
  text,
  label,
  testId,
  className,
}: {
  text: string;
  label: string;
  testId: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast({ title: "Copied", description: `${label} copied to clipboard.` });
      window.setTimeout(() => setCopied(false), 1200);
    } catch (e) {
      console.error(e);
      toast({
        title: "Copy failed",
        description: "Your browser blocked clipboard access. Select text and copy manually.",
        variant: "destructive",
      });
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onCopy}
      className={cn(
        "rounded-xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200",
        className,
      )}
      data-testid={testId}
    >
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      <span className="ml-2">{copied ? "Copied" : "Copy"}</span>
    </Button>
  );
}
