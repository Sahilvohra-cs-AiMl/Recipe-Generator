import { BadgeCheck, Flame, ListChecks, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/utils";

export function RecommendationRecipeCard({
  title,
  reason,
  missingIngredientsText,
  usesOnlyPantry,
  recipe,
  testIdPrefix,
}: {
  title: string;
  reason: string;
  missingIngredientsText: string;
  usesOnlyPantry: boolean;
  recipe: string;
  testIdPrefix: string;
}) {
  const missing = missingIngredientsText
    .split(/\r?\n/g)
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <Card
      className={cn(
        "rounded-3xl border-card-border/70 bg-card/70 backdrop-blur",
        "shadow-xl shadow-black/5 hover:shadow-2xl hover:shadow-black/10 transition-shadow duration-300",
      )}
      data-testid={`${testIdPrefix}-card`}
    >
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="rounded-full border border-border/70 bg-muted/60 text-foreground"
                data-testid={`${testIdPrefix}-badge-recommended`}
              >
                <Sparkles className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Recommended
              </Badge>

              {usesOnlyPantry ? (
                <Badge
                  className="rounded-full bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-sm shadow-primary/20"
                  data-testid={`${testIdPrefix}-badge-pantry-only`}
                >
                  <BadgeCheck className="mr-1.5 h-3.5 w-3.5" />
                  Uses only what you have
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="rounded-full border-border/70 bg-card/50"
                  data-testid={`${testIdPrefix}-badge-may-need`}
                >
                  <Flame className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  Might need a few extras
                </Badge>
              )}
            </div>

            <h3 className="mt-3 text-xl sm:text-2xl font-semibold leading-tight" data-testid={`${testIdPrefix}-title`}>
              {title}
            </h3>

            <p className="mt-2 text-sm text-muted-foreground" data-testid={`${testIdPrefix}-reason`}>
              {reason}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 sm:justify-end">
            <CopyButton text={recipe} label="Recipe" testId={`${testIdPrefix}-copy-recipe`} />
            <CopyButton
              text={missingIngredientsText || "No missing ingredients."}
              label="Missing ingredients"
              testId={`${testIdPrefix}-copy-missing`}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-4">
          <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold">
              <ListChecks className="h-4 w-4 text-primary" />
              <span data-testid={`${testIdPrefix}-missing-title`}>Missing ingredients</span>
            </div>
            <ul className="mt-3 space-y-2 text-sm text-foreground/90" data-testid={`${testIdPrefix}-missing`}>
              {missing.length ? (
                missing.map((l, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-accent/70" />
                    <span className="min-w-0">{l}</span>
                  </li>
                ))
              ) : (
                <li className="text-muted-foreground">Nothing missing — you’re set.</li>
              )}
            </ul>
          </div>

          <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
            <div className="text-sm font-semibold" data-testid={`${testIdPrefix}-recipe-title`}>
              Full recipe
            </div>
            <pre
              className={cn(
                "mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground/90",
                "selection:bg-primary/20",
              )}
              data-testid={`${testIdPrefix}-recipe`}
            >
              {recipe}
            </pre>
          </div>
        </div>
      </div>
    </Card>
  );
}
