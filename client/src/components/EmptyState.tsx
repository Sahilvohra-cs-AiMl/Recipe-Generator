import { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function EmptyState({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  testId = "empty",
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  actionLabel?: string;
  onAction?: () => void;
  testId?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl border border-border/70 bg-card/70 backdrop-blur p-10",
        "shadow-xl shadow-black/5",
      )}
      data-testid={testId}
    >
      <div className="flex flex-col items-center text-center">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
          {icon}
        </div>
        <div className="mt-4 text-lg font-semibold" data-testid={`${testId}-title`}>
          {title}
        </div>
        <div className="mt-1 max-w-md text-sm text-muted-foreground" data-testid={`${testId}-subtitle`}>
          {subtitle}
        </div>

        {actionLabel && onAction ? (
          <Button
            type="button"
            onClick={onAction}
            className={cn(
              "mt-6 rounded-2xl px-6 py-5 font-semibold",
              "bg-gradient-to-r from-primary to-accent text-primary-foreground",
              "shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5",
              "active:translate-y-0 transition-all duration-200",
            )}
            data-testid={`${testId}-action`}
          >
            {actionLabel}
          </Button>
        ) : null}
      </div>
    </div>
  );
}
