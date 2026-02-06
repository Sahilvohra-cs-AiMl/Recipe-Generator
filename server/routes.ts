import type { Express } from "express";
import type { Server } from "http";
import OpenAI from "openai";
import { z } from "zod";
import { api } from "@shared/routes";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

function normalizeLineList(text: string): string {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.join("\n");
}

function buildRecipePrompt(input: {
  dish: string;
  cuisine?: string;
  diet?: string;
  servings?: number;
  timeMinutes?: number;
}): string {
  return [
    "You are a helpful cooking assistant.",
    "Generate a practical home-cooking recipe.",
    "Constraints:",
    "- Output MUST be valid JSON only.",
    "- Ingredients must be realistic and easy to find.",
    "- Steps must be clear and numbered.",
    "- No emojis.",
    "Return JSON with keys:",
    "title (string)",
    "cuisine (string|null)",
    "diet (string|null)",
    "timeMinutes (number)",
    "servings (number)",
    "ingredients (array of strings)",
    "steps (array of strings)",
    "notes (string|null)",
    "Now generate for:",
    `dish: ${input.dish}`,
    input.cuisine ? `cuisine: ${input.cuisine}` : "cuisine: (any)",
    input.diet ? `diet: ${input.diet}` : "diet: (none)",
    input.servings ? `servings: ${input.servings}` : "servings: (default)",
    input.timeMinutes ? `timeMinutes: ${input.timeMinutes}` : "timeMinutes: (default)",
  ].join("\n");
}

function buildRecommendationPrompt(input: {
  pantryText: string;
  preferencesText: string;
  maxResults: number;
}): string {
  return [
    "You are a helpful cooking assistant.",
    "Recommend recipes based on what the user has at home.",
    "Constraints:",
    "- Output MUST be valid JSON only.",
    "- No emojis.",
    "- Recommend recipes that fit the pantry as much as possible.",
    "- Always include missingIngredients for each recipe.",
    "Return JSON with keys:",
    "recipes: array of objects with keys:",
    "- title (string)",
    "- reason (string)",
    "- usesOnlyPantry (boolean)",
    "- missingIngredients (array of strings)",
    "- recipe (string: full recipe including ingredients + steps)",
    "User pantry (free text):",
    input.pantryText,
    "User preferences (free text):",
    input.preferencesText || "(none)",
    `Return up to ${input.maxResults} recipes.`,
  ].join("\n");
}

async function generateRecipeWithAI(input: z.infer<typeof api.recipes.create.input>) {
  const prompt = buildRecipePrompt(input);

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    messages: [
      { role: "system", content: "You output only JSON." },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 1800,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content) as {
    title?: string;
    cuisine?: string | null;
    diet?: string | null;
    timeMinutes?: number;
    servings?: number;
    ingredients?: string[];
    steps?: string[];
    notes?: string | null;
  };

  const title = (parsed.title || input.dish).trim();
  const cuisine = parsed.cuisine ?? input.cuisine ?? null;
  const diet = parsed.diet ?? input.diet ?? null;
  const timeMinutes =
    typeof parsed.timeMinutes === "number"
      ? parsed.timeMinutes
      : input.timeMinutes ?? 20;
  const servings =
    typeof parsed.servings === "number" ? parsed.servings : input.servings ?? 2;

  const ingredients = Array.isArray(parsed.ingredients)
    ? parsed.ingredients
    : [];
  const steps = Array.isArray(parsed.steps) ? parsed.steps : [];

  return {
    title,
    cuisine,
    diet,
    timeMinutes,
    servings,
    ingredientsText: normalizeLineList(ingredients.join("\n")),
    stepsText: normalizeLineList(
      steps.map((s, idx) => `${idx + 1}. ${String(s).trim()}`).join("\n")
    ),
    notes: parsed.notes ?? null,
  };
}

async function generateRecommendationsWithAI(
  input: z.infer<typeof api.recommendations.create.input>
) {
  const maxResults = input.maxResults ?? 5;
  const preferencesText = input.preferencesText ?? "";

  const prompt = buildRecommendationPrompt({
    pantryText: input.pantryText,
    preferencesText,
    maxResults,
  });

  const response = await openai.chat.completions.create({
    model: "gpt-5.2",
    messages: [
      { role: "system", content: "You output only JSON." },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    max_completion_tokens: 2200,
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content) as {
    recipes?: {
      title?: string;
      reason?: string;
      usesOnlyPantry?: boolean;
      missingIngredients?: string[];
      recipe?: string;
    }[];
  };

  const items = Array.isArray(parsed.recipes) ? parsed.recipes : [];

  return {
    pantryText: input.pantryText,
    preferencesText,
    items: items.slice(0, maxResults).map((r) => ({
      title: String(r.title || "Recipe").trim(),
      reason: String(r.reason || "Good match for your pantry.").trim(),
      usesOnlyPantry: Boolean(r.usesOnlyPantry),
      missingIngredientsText: normalizeLineList(
        (Array.isArray(r.missingIngredients) ? r.missingIngredients : []).join(
          "\n"
        )
      ),
      recipe: String(r.recipe || "").trim(),
    })),
  };
}

async function seedDatabase() {
  const existing = await storage.listRecipes();
  if (existing.length > 0) return;

  await storage.createRecipe(
    { dish: "Tomato Garlic Pasta" },
    {
      title: "Tomato Garlic Pasta",
      cuisine: "Italian",
      diet: "Vegetarian",
      timeMinutes: 20,
      servings: 2,
      ingredientsText: [
        "Pasta",
        "Olive oil",
        "Garlic",
        "Canned tomatoes or fresh tomatoes",
        "Salt",
        "Black pepper",
        "Chili flakes (optional)",
        "Basil or parsley (optional)",
      ].join("\n"),
      stepsText: [
        "1. Boil pasta in salted water until al dente.",
        "2. In a pan, warm olive oil and sauté garlic until fragrant.",
        "3. Add tomatoes, salt, pepper, and simmer 8-10 minutes.",
        "4. Toss pasta with sauce; add a splash of pasta water if needed.",
        "5. Finish with herbs and serve hot.",
      ].join("\n"),
      notes: "Add grated cheese if you eat dairy.",
    }
  );
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth first
  await setupAuth(app);
  registerAuthRoutes(app);

  app.get(api.recipes.list.path, async (_req, res) => {
    const rows = await storage.listRecipes();
    res.json(rows);
  });

  app.get(api.recipes.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const row = await storage.getRecipe(id);
    if (!row) {
      return res.status(404).json({ message: "Recipe not found" });
    }
    res.json(row);
  });

  app.post(api.recipes.create.path, async (req, res) => {
    try {
      const input = api.recipes.create.input.parse(req.body);
      const generated = await generateRecipeWithAI(input);
      const created = await storage.createRecipe(input, generated);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.post(api.recommendations.create.path, async (req, res) => {
    try {
      const input = api.recommendations.create.input.parse(req.body);
      const ai = await generateRecommendationsWithAI(input);
      const created = await storage.createRecommendation(input, ai);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.get(api.recommendations.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const rec = await storage.getRecommendation(id);
    if (!rec) {
      return res.status(404).json({ message: "Recommendation not found" });
    }
    res.json(rec);
  });

  await seedDatabase();
  return httpServer;
}

