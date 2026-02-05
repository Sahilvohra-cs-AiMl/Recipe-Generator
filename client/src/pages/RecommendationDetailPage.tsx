import { useMemo } from "react";
import { useRoute } from "wouter";
import { ArrowLeft, Sparkles } from "lucide-react";

import { useRecommendation } from "@/hooks/use-recommendations";
import { AppShell } from "@/components/AppShell";
import { Seo } from "@/components/Seo";
import { SectionHeader } from "@/components/SectionHeader";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";
import { EmptyState } from "@/components/EmptyState";
import { RecommendationRecipeCard } from "@/components/RecommendationCard";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function RecommendationDetailPage() {
  const [, params] = useRoute("/recommendations/:id");
  const id = useMemo(() => Number(params?.id ?? NaN), [params]);

  const { data, isLoading, isError, error, refetch } = useRecommendation(id);

  return (
    <AppShell>
      <Seo
        title={data ? `KitchenMuse — Recommendations #${data.id}` : "KitchenMuse — Recommendations"}
        description="Pantry-based recipe recommendations with missing ingredient lists and full recipes."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Pantry session"
          title={data ? `Recommendations #${data.id}` : "Recommendations"}
          subtitle="Each recipe includes why it fits, what you might be missing, and a ready-to-cook recipe."
          testId="recommendation-detail"
          right={
            <Button
              type="button"
              variant="outline"
              onClick={() => window.history.back()}
              className="rounded-2xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200"
              data-testid="recommendation-detail-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          }
        />

        {isLoading ? (
          <LoadingState title="Loading recommendations…" subtitle="Warming up the pan." testId="recommendation-detail-loading" />
        ) : isError ? (
          <ErrorState
            title="Couldn’t load recommendations"
            message={error instanceof Error ? error.message : "Unknown error"}
            onRetry={() => refetch()}
            testId="recommendation-detail-error"
          />
        ) : data === null ? (
          <EmptyState
            icon={<Sparkles className="h-7 w-7 text-primary" />}
            title="Session not found"
            subtitle="This recommendation session doesn’t exist—or it was removed."
            actionLabel="Go to Generate"
            onAction={() => (window.location.href = "/generate")}
            testId="recommendation-detail-notfound"
          />
        ) : data ? (
          <div className="space-y-4 animate-in-up" data-testid="recommendation-detail-content">
            <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
              <div className="p-5 sm:p-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Created: <span className="text-foreground/90">{data.createdAt}</span>
                  </div>
                  <div className="text-sm text-muted-foreground" data-testid="recommendation-detail-count">
                    {data.recipes.length} recipe{data.recipes.length === 1 ? "" : "s"}
                  </div>
                </div>

                <Separator className="my-5" />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="text-sm font-semibold" data-testid="recommendation-detail-pantry-title">
                      Pantry
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground" data-testid="recommendation-detail-pantryText">
                      {data.pantryText}
                    </pre>
                  </div>
                  <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                    <div className="text-sm font-semibold" data-testid="recommendation-detail-preferences-title">
                      Preferences
                    </div>
                    <pre className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground" data-testid="recommendation-detail-preferencesText">
                      {data.preferencesText || "—"}
                    </pre>
                  </div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 gap-4" data-testid="recommendation-detail-recipes">
              {data.recipes.map((r, idx) => (
                <div key={r.id} className="animate-in-up" style={{ animationDelay: `${idx * 70}ms` }}>
                  <RecommendationRecipeCard
                    title={r.title}
                    reason={r.reason}
                    missingIngredientsText={r.missingIngredientsText}
                    usesOnlyPantry={r.usesOnlyPantry}
                    recipe={r.recipe}
                    testIdPrefix={`recommendation-${r.id}`}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
