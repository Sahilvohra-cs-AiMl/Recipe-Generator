import { PropsWithChildren, useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  BookOpen,
  ChefHat,
  History,
  Moon,
  Sun,
  Sparkles,
  Soup,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  testId: string;
};

function useTheme() {
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    const stored = localStorage.getItem("kitchenai.theme");
    if (stored === "dark" || stored === "light") return stored;
    return window.matchMedia?.("(prefers-color-scheme: dark)")?.matches ? "dark" : "light";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") root.classList.add("dark");
    else root.classList.remove("dark");
    localStorage.setItem("kitchenai.theme", theme);
  }, [theme]);

  return { theme, setTheme };
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div
        className={cn(
          "relative grid h-11 w-11 place-items-center rounded-2xl",
          "bg-gradient-to-br from-primary/95 via-primary/70 to-accent/70",
          "shadow-lg shadow-primary/20 ring-1 ring-white/30 dark:ring-white/10",
        )}
        aria-hidden="true"
      >
        <ChefHat className="h-6 w-6 text-primary-foreground drop-shadow-sm" />
        <span className="pointer-events-none absolute -bottom-2 -right-2 grid h-6 w-6 place-items-center rounded-xl bg-card shadow-md shadow-black/5 ring-1 ring-border">
          <Sparkles className="h-4 w-4 text-primary" />
        </span>
      </div>

      <div className="leading-tight">
        <div className="text-base font-semibold" data-testid="brand-title">
          Kitchen<span className="text-primary">Muse</span>
        </div>
        <div className="text-xs text-muted-foreground" data-testid="brand-subtitle">
          Instant recipes • Smart pantry picks
        </div>
      </div>
    </div>
  );
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      data-testid={item.testId}
      className={cn(
        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
        active
          ? "bg-gradient-to-r from-primary/12 to-accent/10 text-foreground ring-1 ring-primary/15"
          : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
      )}
    >
      <span
        className={cn(
          "grid h-9 w-9 place-items-center rounded-xl border transition-all duration-200",
          active
            ? "border-primary/20 bg-card shadow-sm shadow-black/5"
            : "border-border/70 bg-card/40 group-hover:bg-card group-hover:shadow-sm group-hover:shadow-black/5",
        )}
      >
        <Icon className={cn("h-4.5 w-4.5", active ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
      </span>
      <span className="flex-1">{item.label}</span>
      <span
        className={cn(
          "h-2 w-2 rounded-full transition-all",
          active ? "bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.10)]" : "bg-transparent",
        )}
        aria-hidden="true"
      />
    </Link>
  );
}

export function AppShell({ children }: PropsWithChildren) {
  const [loc] = useLocation();
  const { theme, setTheme } = useTheme();

  const nav = useMemo<NavItem[]>(
    () => [
      { href: "/generate", label: "Generate", icon: Soup, testId: "nav-generate" },
      { href: "/history", label: "History", icon: History, testId: "nav-history" },
      { href: "/about", label: "About", icon: BookOpen, testId: "nav-about" },
    ],
    [],
  );

  return (
    <div className="grain app-bg min-h-screen">
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6 lg:gap-8">
          <aside className="lg:sticky lg:top-8 h-fit">
            <div className="glass rounded-3xl p-5">
              <div className="flex items-start justify-between gap-3">
                <Brand />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  className={cn(
                    "rounded-2xl border-border/70 bg-card/60 backdrop-blur",
                    "hover:bg-card hover:-translate-y-0.5 hover:shadow-md hover:shadow-black/5",
                    "active:translate-y-0 transition-all duration-200",
                  )}
                  data-testid="theme-toggle"
                  aria-label="Toggle theme"
                >
                  {theme === "dark" ? (
                    <Sun className="h-4.5 w-4.5" />
                  ) : (
                    <Moon className="h-4.5 w-4.5" />
                  )}
                </Button>
              </div>

              <Separator className="my-5" />

              <nav className="space-y-2" aria-label="Primary navigation">
                {nav.map((item) => (
                  <SidebarLink key={item.href} item={item} active={loc === item.href || (loc === "/" && item.href === "/generate")} />
                ))}
              </nav>

              <Separator className="my-5" />

              <div className="rounded-2xl border border-border/70 bg-card/60 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <ChefHat className="h-4 w-4 text-primary" />
                  <span data-testid="sidebar-tip-title">Pro tip</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground" data-testid="sidebar-tip">
                  Paste your pantry like a shopping list. The recommender works best with
                  quantities, brands, and equipment you own.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
                    “eggs, yogurt, cumin”
                  </span>
                  <span className="inline-flex items-center rounded-full border border-border/70 bg-muted/60 px-2.5 py-1 text-xs text-muted-foreground">
                    “air fryer”
                  </span>
                </div>
              </div>
            </div>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
