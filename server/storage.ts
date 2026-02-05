import { db } from "./db";
import {
  recipes,
  recipeRecommendations,
  recommendedRecipes,
  type CreateRecipeRequest,
  type CreateRecommendationRequest,
  type RecipeResponse,
  type RecommendationResponse,
} from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  listRecipes(): Promise<RecipeResponse[]>;
  getRecipe(id: number): Promise<RecipeResponse | undefined>;
  createRecipe(input: CreateRecipeRequest, generated: Omit<RecipeResponse, "id">): Promise<RecipeResponse>;

  createRecommendation(
    input: CreateRecommendationRequest,
    rec: {
      pantryText: string;
      preferencesText: string;
      items: {
        title: string;
        reason: string;
        missingIngredientsText: string;
        usesOnlyPantry: boolean;
        recipe: string;
      }[];
    }
  ): Promise<RecommendationResponse>;
  getRecommendation(id: number): Promise<RecommendationResponse | undefined>;
}

export class DatabaseStorage implements IStorage {
  async listRecipes(): Promise<RecipeResponse[]> {
    return await db.select().from(recipes).orderBy(desc(recipes.id));
  }

  async getRecipe(id: number): Promise<RecipeResponse | undefined> {
    const [row] = await db.select().from(recipes).where(eq(recipes.id, id));
    return row;
  }

  async createRecipe(
    _input: CreateRecipeRequest,
    generated: Omit<RecipeResponse, "id">
  ): Promise<RecipeResponse> {
    const [row] = await db.insert(recipes).values(generated).returning();
    return row;
  }

  async createRecommendation(
    input: CreateRecommendationRequest,
    rec: {
      pantryText: string;
      preferencesText: string;
      items: {
        title: string;
        reason: string;
        missingIngredientsText: string;
        usesOnlyPantry: boolean;
        recipe: string;
      }[];
    }
  ): Promise<RecommendationResponse> {
    const [created] = await db
      .insert(recipeRecommendations)
      .values({
        pantryText: rec.pantryText,
        preferencesText: rec.preferencesText,
      })
      .returning();

    if (rec.items.length > 0) {
      await db.insert(recommendedRecipes).values(
        rec.items.map((item) => ({
          recommendationId: created.id,
          title: item.title,
          reason: item.reason,
          missingIngredientsText: item.missingIngredientsText,
          usesOnlyPantry: item.usesOnlyPantry,
          recipe: item.recipe,
        }))
      );
    }

    return {
      id: created.id,
      pantryText: created.pantryText,
      preferencesText: created.preferencesText,
      createdAt: created.createdAt,
      recipes: rec.items.map((item, idx) => ({
        id: idx + 1,
        title: item.title,
        reason: item.reason,
        missingIngredientsText: item.missingIngredientsText,
        usesOnlyPantry: item.usesOnlyPantry,
        recipe: item.recipe,
      })),
    };
  }

  async getRecommendation(id: number): Promise<RecommendationResponse | undefined> {
    const [rec] = await db
      .select()
      .from(recipeRecommendations)
      .where(eq(recipeRecommendations.id, id));

    if (!rec) return undefined;

    const items = await db
      .select()
      .from(recommendedRecipes)
      .where(eq(recommendedRecipes.recommendationId, id))
      .orderBy(recommendedRecipes.id);

    return {
      id: rec.id,
      pantryText: rec.pantryText,
      preferencesText: rec.preferencesText,
      createdAt: rec.createdAt,
      recipes: items.map((item) => ({
        id: item.id,
        title: item.title,
        reason: item.reason,
        missingIngredientsText: item.missingIngredientsText,
        usesOnlyPantry: item.usesOnlyPantry,
        recipe: item.recipe,
      })),
    };
  }
}

export const storage = new DatabaseStorage();
