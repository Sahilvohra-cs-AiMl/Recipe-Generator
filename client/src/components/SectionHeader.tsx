import { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  right,
  testId,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  right?: ReactNode;
  testId?: string;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow ? (
          <div
            className={cn(
              "inline-flex items-center rounded-full border border-border/70 bg-card/60 px-3 py-1 text-xs",
              "text-muted-foreground shadow-sm shadow-black/5",
            )}
            data-testid={testId ? `${testId}-eyebrow` : undefined}
          >
            {eyebrow}
          </div>
        ) : null}
        <h1
          className={cn(
            "mt-3 text-3xl sm:text-4xl lg:text-5xl font-semibold leading-[1.05]",
          )}
          data-testid={testId ? `${testId}-title` : "page-title"}
        >
          {title}
        </h1>
        {subtitle ? (
          <p
            className="mt-3 max-w-2xl text-sm sm:text-base text-muted-foreground"
            data-testid={testId ? `${testId}-subtitle` : undefined}
          >
            {subtitle}
          </p>
        ) : null}
      </div>
      {right ? <div className="shrink-0">{right}</div> : null}
    </div>
  );
}
