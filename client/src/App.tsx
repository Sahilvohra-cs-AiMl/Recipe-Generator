import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import HomeRedirect from "@/pages/HomeRedirect";
import GeneratePage from "@/pages/GeneratePage";
import HistoryPage from "@/pages/HistoryPage";
import RecipeDetailPage from "@/pages/RecipeDetailPage";
import RecommendationDetailPage from "@/pages/RecommendationDetailPage";
import AboutPage from "@/pages/AboutPage";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRedirect} />
      <Route path="/generate" component={GeneratePage} />
      <Route path="/history" component={HistoryPage} />
      <Route path="/recipes/:id" component={RecipeDetailPage} />
      <Route path="/recommendations/:id" component={RecommendationDetailPage} />
      <Route path="/about" component={AboutPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
