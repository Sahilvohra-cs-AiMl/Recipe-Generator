import { Clock, Users, UtensilsCrossed } from "lucide-react";
import type { RecipeResponse } from "@shared/routes";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CopyButton } from "@/components/CopyButton";
import { cn } from "@/lib/utils";

function lines(text: string) {
  return text
    .split(/\r?\n/g)
    .map((l) => l.trim())
    .filter(Boolean);
}

export function RecipeCard({
  recipe,
  variant = "full",
  testIdPrefix = "recipe",
}: {
  recipe: RecipeResponse;
  variant?: "full" | "compact";
  testIdPrefix?: string;
}) {
  const ing = lines(recipe.ingredientsText);
  const steps = lines(recipe.stepsText);

  return (
    <Card
      className={cn(
        "relative overflow-hidden rounded-3xl border-card-border/70 bg-card/70 backdrop-blur",
        "shadow-xl shadow-black/5",
      )}
      data-testid={`${testIdPrefix}-card`}
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.65]">
        <div className="absolute -top-28 -right-28 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-28 -left-28 h-64 w-64 rounded-full bg-accent/10 blur-3xl" />
      </div>

      <div className="relative p-5 sm:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="rounded-full border border-border/70 bg-muted/60 text-foreground"
                data-testid={`${testIdPrefix}-badge-generated`}
              >
                <UtensilsCrossed className="mr-1.5 h-3.5 w-3.5 text-primary" />
                Generated
              </Badge>
              {recipe.cuisine ? (
                <Badge
                  variant="outline"
                  className="rounded-full border-border/70 bg-card/50"
                  data-testid={`${testIdPrefix}-badge-cuisine`}
                >
                  {recipe.cuisine}
                </Badge>
              ) : null}
              {recipe.diet ? (
                <Badge
                  variant="outline"
                  className="rounded-full border-border/70 bg-card/50"
                  data-testid={`${testIdPrefix}-badge-diet`}
                >
                  {recipe.diet}
                </Badge>
              ) : null}
            </div>

            <h2
              className="mt-3 text-2xl sm:text-3xl font-semibold leading-tight"
              data-testid={`${testIdPrefix}-title`}
            >
              {recipe.title}
            </h2>

            <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5" data-testid={`${testIdPrefix}-time`}>
                <Clock className="h-4 w-4 text-primary/90" />
                {recipe.timeMinutes} min
              </span>
              <span className="text-muted-foreground/60">•</span>
              <span className="inline-flex items-center gap-1.5" data-testid={`${testIdPrefix}-servings`}>
                <Users className="h-4 w-4 text-primary/90" />
                Serves {recipe.servings}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 md:justify-end">
            <CopyButton
              text={recipe.ingredientsText}
              label="Ingredients"
              testId={`${testIdPrefix}-copy-ingredients`}
            />
            <CopyButton
              text={recipe.stepsText}
              label="Steps"
              testId={`${testIdPrefix}-copy-steps`}
            />
          </div>
        </div>

        {variant === "compact" ? null : (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
              <div className="text-sm font-semibold" data-testid={`${testIdPrefix}-ingredients-title`}>
                Ingredients
              </div>
              <ul className="mt-3 space-y-2 text-sm text-foreground/90" data-testid={`${testIdPrefix}-ingredients`}>
                {ing.length ? (
                  ing.map((l, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                      <span className="min-w-0">{l}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground">No ingredients provided.</li>
                )}
              </ul>
            </div>

            <div className="rounded-2xl border border-border/70 bg-card/60 p-4 sm:p-5">
              <div className="text-sm font-semibold" data-testid={`${testIdPrefix}-steps-title`}>
                Steps
              </div>
              <ol className="mt-3 space-y-3 text-sm text-foreground/90" data-testid={`${testIdPrefix}-steps`}>
                {steps.length ? (
                  steps.map((l, idx) => (
                    <li key={idx} className="flex gap-3">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-semibold text-primary ring-1 ring-primary/15">
                        {idx + 1}
                      </span>
                      <span className="min-w-0">{l}</span>
                    </li>
                  ))
                ) : (
                  <li className="text-muted-foreground">No steps provided.</li>
                )}
              </ol>
            </div>
          </div>
        )}

        {recipe.notes ? (
          <div className="mt-4 rounded-2xl border border-border/70 bg-muted/40 p-4 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Notes:</span>{" "}
            <span data-testid={`${testIdPrefix}-notes`}>{recipe.notes}</span>
          </div>
        ) : null}
      </div>
    </Card>
  );
}
