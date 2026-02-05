import { AlertTriangle, RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
  testId = "error",
  className,
}: {
  title?: string;
  message: string;
  onRetry: () => void;
  testId?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-destructive/25 bg-card/70 backdrop-blur p-8",
        "shadow-xl shadow-black/5",
        className,
      )}
      data-testid={testId}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-destructive/10 ring-1 ring-destructive/20">
            <AlertTriangle className="h-6 w-6 text-destructive" />
          </div>
          <div>
            <div className="text-base font-semibold" data-testid={`${testId}-title`}>
              {title}
            </div>
            <div className="mt-1 text-sm text-muted-foreground" data-testid={`${testId}-message`}>
              {message}
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={onRetry}
          className="rounded-xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200"
          data-testid={`${testId}-retry`}
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          Retry
        </Button>
      </div>
    </div>
  );
}
