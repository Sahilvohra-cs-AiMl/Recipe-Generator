import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  serial,
  integer,
  boolean,
  timestamp,
  index,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================
// Auth models (merged from blueprint)
// ============================================

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// ============================================
// Recipe generator domain
// ============================================

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  title: text("title").notNull(),
  cuisine: text("cuisine"),
  diet: text("diet"),
  timeMinutes: integer("time_minutes").notNull().default(20),
  servings: integer("servings").notNull().default(2),
  ingredientsText: text("ingredients_text").notNull(),
  stepsText: text("steps_text").notNull(),
  notes: text("notes"),
});

export const recipeRecommendations = pgTable("recipe_recommendations", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").references(() => users.id),
  pantryText: text("pantry_text").notNull(),
  preferencesText: text("preferences_text").notNull().default(""),
  createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
});

export const recommendedRecipes = pgTable("recommended_recipes", {
  id: serial("id").primaryKey(),
  recommendationId: integer("recommendation_id")
    .notNull()
    .references(() => recipeRecommendations.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  reason: text("reason").notNull(),
  missingIngredientsText: text("missing_ingredients_text").notNull().default(""),
  usesOnlyPantry: boolean("uses_only_pantry").notNull().default(false),
  recipe: text("recipe").notNull(),
});

export const insertRecipeSchema = createInsertSchema(recipes).omit({
  id: true,
});

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;

export type CreateRecipeRequest = {
  dish: string;
  cuisine?: string;
  diet?: string;
  servings?: number;
  timeMinutes?: number;
};

export type CreateRecommendationRequest = {
  pantryText: string;
  preferencesText?: string;
  maxResults?: number;
};

export type RecipeResponse = Recipe;

export type RecommendationResponse = {
  id: number;
  pantryText: string;
  preferencesText: string;
  createdAt: string;
  recipes: {
    id: number;
    title: string;
    reason: string;
    missingIngredientsText: string;
    usesOnlyPantry: boolean;
    recipe: string;
  }[];
};
