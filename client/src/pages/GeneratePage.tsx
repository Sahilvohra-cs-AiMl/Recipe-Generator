import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { z } from "zod";
import { ChefHat, ClipboardList, Sparkles, Wand2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import type { CreateRecipeRequest, CreateRecommendationRequest } from "@shared/schema";
import { useCreateRecipe } from "@/hooks/use-recipes";
import { useCreateRecommendation } from "@/hooks/use-recommendations";

import { AppShell } from "@/components/AppShell";
import { Seo } from "@/components/Seo";
import { SectionHeader } from "@/components/SectionHeader";
import { RecipeCard } from "@/components/RecipeCard";
import { RecommendationRecipeCard } from "@/components/RecommendationCard";
import { LoadingState } from "@/components/LoadingState";
import { ErrorState } from "@/components/ErrorState";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";

const choiceSchema = z.object({
  dish: z.string().min(2, "Tell me what you’re craving (at least 2 characters)."),
  cuisine: z.string().optional().or(z.literal("")),
  diet: z.string().optional().or(z.literal("")),
  servings: z.coerce.number().int().min(1).max(20).optional(),
  timeMinutes: z.coerce.number().int().min(5).max(240).optional(),
});

const pantrySchema = z.object({
  pantryText: z.string().min(3, "Add at least a few ingredients."),
  preferencesText: z.string().optional().or(z.literal("")),
  maxResults: z.coerce.number().int().min(1).max(10).optional(),
});

export default function GeneratePage() {
  const { toast } = useToast();

  const createRecipe = useCreateRecipe();
  const createRec = useCreateRecommendation();

  const [activeTab, setActiveTab] = useState<"choice" | "pantry">("choice");
  const [generatedRecipe, setGeneratedRecipe] = useState<any | null>(null);
  const [recommendation, setRecommendation] = useState<any | null>(null);

  const choiceForm = useForm<z.infer<typeof choiceSchema>>({
    resolver: zodResolver(choiceSchema),
    defaultValues: {
      dish: "",
      cuisine: "",
      diet: "",
      servings: 2,
      timeMinutes: 20,
    },
  });

  const pantryForm = useForm<z.infer<typeof pantrySchema>>({
    resolver: zodResolver(pantrySchema),
    defaultValues: {
      pantryText: "",
      preferencesText: "",
      maxResults: 5,
    },
  });

  const canQuickFill = useMemo(() => {
    const t = pantryForm.watch("pantryText")?.trim();
    return !t?.length;
  }, [pantryForm]);

  useEffect(() => {
    // Reset results when switching tabs (keeps the UI crisp)
    setGeneratedRecipe(null);
    setRecommendation(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const submitChoice = async (values: z.infer<typeof choiceSchema>) => {
    const payload: CreateRecipeRequest = {
      dish: values.dish,
      cuisine: values.cuisine?.trim() ? values.cuisine.trim() : undefined,
      diet: values.diet?.trim() ? values.diet.trim() : undefined,
      servings: values.servings,
      timeMinutes: values.timeMinutes,
    };

    try {
      const res = await createRecipe.mutateAsync(payload);
      setGeneratedRecipe(res);
      toast({
        title: "Recipe generated",
        description: "Your recipe is ready — tweak and cook.",
      });
    } catch (e) {
      toast({
        title: "Couldn’t generate recipe",
        description: e instanceof Error ? e.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  const submitPantry = async (values: z.infer<typeof pantrySchema>) => {
    const payload: CreateRecommendationRequest = {
      pantryText: values.pantryText,
      preferencesText: values.preferencesText?.trim() ? values.preferencesText.trim() : undefined,
      maxResults: values.maxResults,
    };

    try {
      const res = await createRec.mutateAsync(payload);
      setRecommendation(res);
      toast({
        title: "Recommendations ready",
        description: "Pick a recipe and start cooking.",
      });
    } catch (e) {
      toast({
        title: "Couldn’t get recommendations",
        description: e instanceof Error ? e.message : "Unknown error",
        variant: "destructive",
      });
    }
  };

  return (
    <AppShell>
      <Seo
        title="KitchenMuse — Generate Recipes Instantly"
        description="Generate a recipe by dish name or get smart recommendations based on what you have in your pantry."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="Instant recipe generator"
          title="Cook something brilliant."
          subtitle="Two modes: tell us what you want—or paste what you’ve got. We’ll turn it into a delicious, step‑by‑step plan."
          testId="generate"
          right={
            <div className="flex flex-wrap gap-2">
              <Link
                href="/history"
                className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-sm font-semibold text-foreground shadow-sm shadow-black/5 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/10 active:translate-y-0 transition-all duration-200"
                data-testid="generate-go-history"
              >
                View history
              </Link>
            </div>
          }
        />

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as any)}
          className="animate-in-up"
          data-testid="generate-tabs"
        >
          <TabsList
            className="grid w-full grid-cols-2 rounded-2xl bg-card/60 p-1 shadow-sm shadow-black/5 border border-border/70"
            data-testid="generate-tabs-list"
          >
            <TabsTrigger
              value="choice"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/15 data-[state=active]:to-accent/10 data-[state=active]:shadow-sm"
              data-testid="tab-choice"
            >
              <Wand2 className="mr-2 h-4 w-4" />
              Recipe by choice
            </TabsTrigger>
            <TabsTrigger
              value="pantry"
              className="rounded-xl data-[state=active]:bg-gradient-to-r data-[state=active]:from-primary/15 data-[state=active]:to-accent/10 data-[state=active]:shadow-sm"
              data-testid="tab-pantry"
            >
              <ClipboardList className="mr-2 h-4 w-4" />
              Recommend from pantry
            </TabsTrigger>
          </TabsList>

          <TabsContent value="choice" className="mt-6 space-y-6" data-testid="tab-choice-content">
            <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      From a craving to a plan
                    </div>
                    <h2 className="mt-3 text-xl sm:text-2xl font-semibold" data-testid="choice-form-title">
                      Generate a recipe
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground" data-testid="choice-form-subtitle">
                      Tell us the dish. Optional: cuisine, diet, servings, and time.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      choiceForm.reset({ dish: "paneer tikka", cuisine: "North Indian", diet: "vegetarian", servings: 3, timeMinutes: 25 });
                      toast({ title: "Example filled", description: "Feel free to tweak and generate." });
                    }}
                    className="rounded-2xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200"
                    data-testid="choice-example"
                  >
                    <ChefHat className="mr-2 h-4 w-4" />
                    Use example
                  </Button>
                </div>

                <Separator className="my-5" />

                <Form {...choiceForm}>
                  <form
                    onSubmit={choiceForm.handleSubmit(submitChoice)}
                    className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    data-testid="choice-form"
                  >
                    <FormField
                      control={choiceForm.control}
                      name="dish"
                      render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Dish</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="e.g., lemon garlic pasta"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="choice-dish"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={choiceForm.control}
                      name="cuisine"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cuisine (optional)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="Italian, Thai, Mexican…"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="choice-cuisine"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={choiceForm.control}
                      name="diet"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Diet (optional)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              placeholder="vegetarian, vegan, keto…"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="choice-diet"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={choiceForm.control}
                      name="servings"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Servings</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              inputMode="numeric"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="choice-servings"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={choiceForm.control}
                      name="timeMinutes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time (minutes)</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              inputMode="numeric"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="choice-timeMinutes"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="md:col-span-2 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between pt-2">
                      <div className="text-xs text-muted-foreground" data-testid="choice-hint">
                        Tip: Keep it simple—dish + 1 constraint yields the best results.
                      </div>
                      <Button
                        type="submit"
                        disabled={createRecipe.isPending}
                        className="rounded-2xl px-6 py-6 font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                        data-testid="choice-submit"
                      >
                        {createRecipe.isPending ? "Generating…" : "Generate recipe"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </Card>

            {createRecipe.isPending ? (
              <LoadingState
                title="Generating your recipe…"
                subtitle="Balancing flavors, timings, and steps."
                testId="choice-loading"
              />
            ) : createRecipe.isError ? (
              <ErrorState
                title="Recipe generation failed"
                message={createRecipe.error instanceof Error ? createRecipe.error.message : "Unknown error"}
                onRetry={() => choiceForm.handleSubmit(submitChoice)()}
                testId="choice-error"
              />
            ) : generatedRecipe ? (
              <div className="animate-in-up" data-testid="choice-result">
                <RecipeCard recipe={generatedRecipe} testIdPrefix="generated" />
              </div>
            ) : null}
          </TabsContent>

          <TabsContent value="pantry" className="mt-6 space-y-6" data-testid="tab-pantry-content">
            <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                      <Sparkles className="h-3.5 w-3.5 text-primary" />
                      Pantry → possibilities
                    </div>
                    <h2 className="mt-3 text-xl sm:text-2xl font-semibold" data-testid="pantry-form-title">
                      Recommend recipes from what you have
                    </h2>
                    <p className="mt-2 text-sm text-muted-foreground" data-testid="pantry-form-subtitle">
                      Paste your pantry and preferences. We’ll return 3–5 recipes with missing ingredient lists.
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      pantryForm.reset({
                        pantryText:
                          "eggs\nonion\ngarlic\ntomatoes\nyogurt\nrice\nblack pepper\ncumin\nolive oil\ncheddar\nfrozen peas",
                        preferencesText: "vegetarian, quick, one-pan if possible. I have a nonstick pan and an oven.",
                        maxResults: 5,
                      });
                      toast({ title: "Example filled", description: "Now hit Recommend." });
                    }}
                    className="rounded-2xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200"
                    data-testid="pantry-example"
                  >
                    <ChefHat className="mr-2 h-4 w-4" />
                    Use example
                  </Button>
                </div>

                <Separator className="my-5" />

                <Form {...pantryForm}>
                  <form
                    onSubmit={pantryForm.handleSubmit(submitPantry)}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-4"
                    data-testid="pantry-form"
                  >
                    <FormField
                      control={pantryForm.control}
                      name="pantryText"
                      render={({ field }) => (
                        <FormItem className="lg:row-span-2">
                          <FormLabel>What’s in your kitchen?</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Paste ingredients, one per line…"
                              className="min-h-[180px] rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="pantry-pantryText"
                            />
                          </FormControl>
                          <FormMessage />
                          <div className="pt-2 flex gap-2">
                            <Button
                              type="button"
                              variant="secondary"
                              onClick={() => {
                                pantryForm.setValue("pantryText", "");
                                toast({ title: "Cleared", description: "Pantry input cleared." });
                              }}
                              className="rounded-xl"
                              data-testid="pantry-clear"
                            >
                              Clear
                            </Button>
                            <Button
                              type="button"
                              variant="outline"
                              disabled={!canQuickFill}
                              onClick={() => {
                                pantryForm.setValue(
                                  "pantryText",
                                  "chicken breast\nlemon\ngarlic\nbutter\npasta\nparmesan\nspinach\nchili flakes\nsalt\nblack pepper",
                                );
                                toast({ title: "Quick fill", description: "A simple pantry set is in." });
                              }}
                              className="rounded-xl border-border/70 bg-card/60 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5 active:translate-y-0 transition-all duration-200 disabled:opacity-50"
                              data-testid="pantry-quickfill"
                            >
                              Quick fill
                            </Button>
                          </div>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={pantryForm.control}
                      name="preferencesText"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Preferences (optional)</FormLabel>
                          <FormControl>
                            <Textarea
                              {...field}
                              placeholder="Diet, cuisine, allergies, equipment, spice level…"
                              className="min-h-[120px] rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="pantry-preferencesText"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={pantryForm.control}
                      name="maxResults"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Max results</FormLabel>
                          <FormControl>
                            <Input
                              {...field}
                              type="number"
                              inputMode="numeric"
                              className="h-12 rounded-2xl bg-background/60 border-2 border-border/70 focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all"
                              data-testid="pantry-maxResults"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="lg:col-span-1 flex items-end justify-end pt-2">
                      <Button
                        type="submit"
                        disabled={createRec.isPending}
                        className="w-full rounded-2xl px-6 py-6 font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
                        data-testid="pantry-submit"
                      >
                        {createRec.isPending ? "Recommending…" : "Recommend recipes"}
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </Card>

            {createRec.isPending ? (
              <LoadingState
                title="Finding your best matches…"
                subtitle="Prioritizing what you already have."
                testId="pantry-loading"
              />
            ) : createRec.isError ? (
              <ErrorState
                title="Recommendation failed"
                message={createRec.error instanceof Error ? createRec.error.message : "Unknown error"}
                onRetry={() => pantryForm.handleSubmit(submitPantry)()}
                testId="pantry-error"
              />
            ) : recommendation ? (
              <div className="space-y-4 animate-in-up" data-testid="pantry-result">
                <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
                  <div className="p-5 sm:p-6">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-border/70 bg-muted/50 px-3 py-1 text-xs text-muted-foreground">
                          <Sparkles className="h-3.5 w-3.5 text-primary" />
                          Recommendation session
                        </div>
                        <div className="mt-3 text-lg font-semibold" data-testid="recommendation-session-title">
                          Your pantry recommendations
                        </div>
                        <div className="mt-1 text-sm text-muted-foreground" data-testid="recommendation-session-meta">
                          Session ID:{" "}
                          <span className="font-mono text-foreground/90">{recommendation.id}</span> •{" "}
                          <span>{recommendation.createdAt}</span>
                        </div>
                      </div>

                      <Link
                        href={`/recommendations/${recommendation.id}`}
                        className="rounded-2xl border border-border/70 bg-card/60 px-4 py-2 text-sm font-semibold text-foreground shadow-sm shadow-black/5 hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/10 active:translate-y-0 transition-all duration-200"
                        data-testid="recommendation-open-page"
                      >
                        Open as page
                      </Link>
                    </div>

                    <Separator className="my-5" />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                        <div className="text-sm font-semibold" data-testid="recommendation-pantry-title">
                          Pantry
                        </div>
                        <pre
                          className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground"
                          data-testid="recommendation-pantryText"
                        >
                          {recommendation.pantryText}
                        </pre>
                      </div>
                      <div className="rounded-2xl border border-border/70 bg-muted/30 p-4">
                        <div className="text-sm font-semibold" data-testid="recommendation-preferences-title">
                          Preferences
                        </div>
                        <pre
                          className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground"
                          data-testid="recommendation-preferencesText"
                        >
                          {recommendation.preferencesText || "—"}
                        </pre>
                      </div>
                    </div>
                  </div>
                </Card>

                <div className="grid grid-cols-1 gap-4" data-testid="recommendation-recipes-list">
                  {(recommendation.recipes || []).map((r: any, idx: number) => (
                    <div key={r.id} className="animate-in-up" style={{ animationDelay: `${idx * 70}ms` }}>
                      <RecommendationRecipeCard
                        title={r.title}
                        reason={r.reason}
                        missingIngredientsText={r.missingIngredientsText}
                        usesOnlyPantry={r.usesOnlyPantry}
                        recipe={r.recipe}
                        testIdPrefix={`rec-${r.id}`}
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
