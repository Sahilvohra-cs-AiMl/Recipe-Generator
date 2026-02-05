import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ChefHat, FileText, Search, SlidersHorizontal } from "lucide-react";

import { useRecipes } from "@/hooks/use-recipes";
import { AppShell } from "@/components/AppShell";
import { Seo } from "@/components/Seo";
import { SectionHeader } from "@/components/SectionHeader";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";
import { EmptyState } from "@/components/EmptyState";
import { RecipeCard } from "@/components/RecipeCard";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type SortKey = "newest" | "title" | "time";

export default function HistoryPage() {
  const { data, isLoading, isError, error, refetch } = useRecipes();
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("newest");

  const filtered = useMemo(() => {
    const list = data ?? [];
    const qq = q.trim().toLowerCase();
    const base = qq
      ? list.filter((r) => {
          const hay = `${r.title} ${r.cuisine ?? ""} ${r.diet ?? ""}`.toLowerCase();
          return hay.includes(qq);
        })
      : list;

    const sorted = [...base].sort((a, b) => {
      if (sort === "title") return a.title.localeCompare(b.title);
      if (sort === "time") return (a.timeMinutes ?? 0) - (b.timeMinutes ?? 0);
      // "newest": backend doesn't expose createdAt; best-effort newest by id desc
      return (b.id ?? 0) - (a.id ?? 0);
    });

    return sorted;
  }, [data, q, sort]);

  return (
    <AppShell>
      <Seo
        title="KitchenMuse — History"
        description="Browse your previously generated recipes. Search, sort, and reopen your favorites."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Your cookbook"
          title="History"
          subtitle="Everything you generated, neatly stored. Search by title, cuisine, or diet."
          testId="history"
          right={
            <Link
              href="/generate"
              className="rounded-2xl px-5 py-2.5 font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              data-testid="history-go-generate"
            >
              Generate new
            </Link>
          }
        />

        <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
          <div className="p-5 sm:p-6">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search recipes…"
                  className={cn(
                    "h-12 pl-11 rounded-2xl bg-background/60 border-2 border-border/70",
                    "focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all",
                  )}
                  data-testid="history-search"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge
                  variant="outline"
                  className="rounded-full border-border/70 bg-card/50"
                  data-testid="history-count"
                >
                  <FileText className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  {filtered.length} recipe{filtered.length === 1 ? "" : "s"}
                </Badge>

                <Button
                  type="button"
                  variant={sort === "newest" ? "default" : "outline"}
                  onClick={() => setSort("newest")}
                  className={cn(
                    "rounded-xl",
                    sort === "newest"
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md shadow-primary/20"
                      : "border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200",
                  )}
                  data-testid="history-sort-newest"
                >
                  <SlidersHorizontal className="mr-2 h-4 w-4" />
                  Newest
                </Button>

                <Button
                  type="button"
                  variant={sort === "title" ? "default" : "outline"}
                  onClick={() => setSort("title")}
                  className={cn(
                    "rounded-xl",
                    sort === "title"
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md shadow-primary/20"
                      : "border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200",
                  )}
                  data-testid="history-sort-title"
                >
                  Title
                </Button>

                <Button
                  type="button"
                  variant={sort === "time" ? "default" : "outline"}
                  onClick={() => setSort("time")}
                  className={cn(
                    "rounded-xl",
                    sort === "time"
                      ? "bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md shadow-primary/20"
                      : "border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200",
                  )}
                  data-testid="history-sort-time"
                >
                  Time
                </Button>
              </div>
            </div>

            <Separator className="my-5" />

            {isLoading ? (
              <LoadingState
                title="Loading your cookbook…"
                subtitle="Fetching previously generated recipes."
                testId="history-loading"
              />
            ) : isError ? (
              <ErrorState
                title="Couldn’t load history"
                message={error instanceof Error ? error.message : "Unknown error"}
                onRetry={() => refetch()}
                testId="history-error"
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={<ChefHat className="h-7 w-7 text-primary" />}
                title="No recipes yet"
                subtitle="Generate your first recipe and it will show up here."
                actionLabel="Generate a recipe"
                onAction={() => (window.location.href = "/generate")}
                testId="history-empty"
              />
            ) : (
              <div className="space-y-4" data-testid="history-list">
                {filtered.map((r, idx) => (
                  <div key={r.id} className="animate-in-up" style={{ animationDelay: `${idx * 60}ms` }}>
                    <RecipeCard recipe={r} variant="compact" testIdPrefix={`history-${r.id}`} />
                    <div className="mt-3 flex justify-end">
                      <Link
                        href={`/recipes/${r.id}`}
                        className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-sm font-semibold text-foreground shadow-sm shadow-black/5 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/10 active:translate-y-0 transition-all duration-200"
                        data-testid={`history-open-${r.id}`}
                      >
                        Open details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
