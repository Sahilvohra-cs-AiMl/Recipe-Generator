import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export function LoadingState({
  title = "Cooking up something good…",
  subtitle = "Just a moment.",
  testId = "loading",
  className,
}: {
  title?: string;
  subtitle?: string;
  testId?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/70 bg-card/70 backdrop-blur p-8",
        "shadow-xl shadow-black/5",
        className,
      )}
      data-testid={testId}
    >
      <div className="flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
        <div>
          <div className="text-base font-semibold" data-testid={`${testId}-title`}>
            {title}
          </div>
          <div className="mt-1 text-sm text-muted-foreground" data-testid={`${testId}-subtitle`}>
            {subtitle}
          </div>
        </div>
      </div>
    </div>
  );
}
