import { useMemo } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, BookOpen, ChefHat, ExternalLink } from "lucide-react";

import { useRecipe } from "@/hooks/use-recipes";
import { AppShell } from "@/components/AppShell";
import { Seo } from "@/components/Seo";
import { SectionHeader } from "@/components/SectionHeader";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";
import { EmptyState } from "@/components/EmptyState";
import { RecipeCard } from "@/components/RecipeCard";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function RecipeDetailPage() {
  const [, params] = useRoute("/recipes/:id");
  const id = useMemo(() => Number(params?.id ?? NaN), [params]);

  const { data, isLoading, isError, error, refetch } = useRecipe(id);

  return (
    <AppShell>
      <Seo
        title={data ? `KitchenMuse — ${data.title}` : "KitchenMuse — Recipe"}
        description={data ? `Recipe details for ${data.title}. Ingredients, steps, and notes.` : "Recipe details page."}
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Recipe details"
          title={data?.title ?? "Recipe"}
          subtitle="Copy ingredients and steps. Make it yours."
          testId="recipe-detail"
          right={
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => window.history.back()}
                className="rounded-2xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200"
                data-testid="recipe-detail-back"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <a
                href="/generate"
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = "/generate";
                }}
                className="hidden"
              />
            </div>
          }
        />

        {isLoading ? (
          <LoadingState title="Loading recipe…" subtitle="Setting the table." testId="recipe-detail-loading" />
        ) : isError ? (
          <ErrorState
            title="Couldn’t load recipe"
            message={error instanceof Error ? error.message : "Unknown error"}
            onRetry={() => refetch()}
            testId="recipe-detail-error"
          />
        ) : data === null ? (
          <EmptyState
            icon={<BookOpen className="h-7 w-7 text-primary" />}
            title="Recipe not found"
            subtitle="It may have been removed, or the link is incorrect."
            actionLabel="Go to history"
            onAction={() => (window.location.href = "/history")}
            testId="recipe-detail-notfound"
          />
        ) : data ? (
          <div className="space-y-4 animate-in-up" data-testid="recipe-detail-content">
            <RecipeCard recipe={data} testIdPrefix="recipe-detail" />

            <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
              <div className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
                    <ChefHat className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm font-semibold" data-testid="recipe-detail-next-title">
                      Next: get pantry-based ideas
                    </div>
                    <div className="mt-1 text-sm text-muted-foreground" data-testid="recipe-detail-next-subtitle">
                      Paste what’s at home and we’ll recommend more recipes like this.
                    </div>
                  </div>
                </div>

                <Button
                  type="button"
                  onClick={() => (window.location.href = "/generate")}
                  className="rounded-2xl px-6 py-6 font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                  data-testid="recipe-detail-go-generate"
                >
                  Try pantry mode
                  <ExternalLink className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </Card>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
