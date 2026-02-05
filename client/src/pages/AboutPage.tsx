import { Link } from "wouter";
import { BadgeCheck, ChefHat, ClipboardList, Sparkles, Wand2 } from "lucide-react";

import { AppShell } from "@/components/AppShell";
import { Seo } from "@/components/Seo";
import { SectionHeader } from "@/components/SectionHeader";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

function Feature({
  icon,
  title,
  description,
  testId,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  testId: string;
}) {
  return (
    <Card
      className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5 p-5 sm:p-6 hover:shadow-2xl hover:shadow-black/10 transition-shadow duration-300"
      data-testid={testId}
    >
      <div className="flex items-start gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
          {icon}
        </div>
        <div className="min-w-0">
          <div className="text-base font-semibold">{title}</div>
          <div className="mt-1 text-sm text-muted-foreground">{description}</div>
        </div>
      </div>
    </Card>
  );
}

export default function AboutPage() {
  return (
    <AppShell>
      <Seo
        title="KitchenMuse — About"
        description="KitchenMuse generates instant recipes and smart pantry-based recommendations."
      />

      <div className="space-y-6">
        <SectionHeader
          eyebrow="How it works"
          title="A calmer way to decide what to cook."
          subtitle="KitchenMuse is built for everyday cooking: quick prompts, clear steps, and recommendations that respect what you already have."
          testId="about"
          right={
            <Link
              href="/generate"
              className="rounded-2xl px-5 py-2.5 font-semibold bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/25 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200"
              data-testid="about-go-generate"
            >
              Start cooking
            </Link>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Feature
            icon={<Wand2 className="h-6 w-6 text-primary" />}
            title="Recipe by choice"
            description="Type a dish name, optionally add cuisine/diet/time. You get a complete ingredients list and steps."
            testId="about-feature-choice"
          />
          <Feature
            icon={<ClipboardList className="h-6 w-6 text-primary" />}
            title="Recommend from pantry"
            description="Paste your pantry and preferences. We return 3–5 ideas, each with a missing-ingredients checklist."
            testId="about-feature-pantry"
          />
          <Feature
            icon={<BadgeCheck className="h-6 w-6 text-primary" />}
            title="Transparent constraints"
            description="We label recipes that use only what you have, and we always show what you might need to buy."
            testId="about-feature-transparent"
          />
          <Feature
            icon={<Sparkles className="h-6 w-6 text-primary" />}
            title="Copy-friendly"
            description="One click to copy ingredients or steps — perfect for notes, shopping lists, or sharing."
            testId="about-feature-copy"
          />
        </div>

        <Card className="rounded-3xl border-card-border/70 bg-card/70 backdrop-blur shadow-xl shadow-black/5">
          <div className="p-5 sm:p-6">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 ring-1 ring-primary/15">
                <ChefHat className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0">
                <div className="text-base font-semibold" data-testid="about-privacy-title">
                  Tip for best results
                </div>
                <div className="mt-1 text-sm text-muted-foreground" data-testid="about-privacy-subtitle">
                  Include equipment (air fryer, blender, oven), dietary needs, and any “must use” ingredients. The recommender becomes dramatically better.
                </div>
              </div>
            </div>

            <Separator className="my-5" />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4" data-testid="about-example-1">
                <div className="font-semibold">Pantry</div>
                <div className="mt-2 text-muted-foreground whitespace-pre-wrap">
                  rice, eggs, peas, soy sauce, garlic
                </div>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4" data-testid="about-example-2">
                <div className="font-semibold">Preferences</div>
                <div className="mt-2 text-muted-foreground whitespace-pre-wrap">
                  vegetarian, spicy, 20 min, one pan
                </div>
              </div>
              <div className="rounded-2xl border border-border/70 bg-muted/30 p-4" data-testid="about-example-3">
                <div className="font-semibold">Equipment</div>
                <div className="mt-2 text-muted-foreground whitespace-pre-wrap">
                  wok or skillet, oven ok
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
