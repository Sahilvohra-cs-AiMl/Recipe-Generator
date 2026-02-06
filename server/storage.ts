import { db } from "./db";
import {
  recipes,
  recipeRecommendations,
  recommendedRecipes,
  users,
  type CreateRecipeRequest,
  type CreateRecommendationRequest,
  type RecipeResponse,
  type RecommendationResponse,
  type User,
  type UpsertUser,
} from "@shared/schema";
import { desc, eq } from "drizzle-orm";

export interface IStorage {
  // Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Recipes
  listRecipes(userId?: string): Promise<RecipeResponse[]>;
  getRecipe(id: number): Promise<RecipeResponse | undefined>;
  createRecipe(input: CreateRecipeRequest, generated: Omit<RecipeResponse, "id">, userId?: string): Promise<RecipeResponse>;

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
    },
    userId?: string
  ): Promise<RecommendationResponse>;
  getRecommendation(id: number): Promise<RecommendationResponse | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Auth implementation
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async listRecipes(userId?: string): Promise<RecipeResponse[]> {
    let query = db.select().from(recipes);
    if (userId) {
      // @ts-ignore
      query = query.where(eq(recipes.userId, userId));
    }
    return await query.orderBy(desc(recipes.id));
  }

  async getRecipe(id: number): Promise<RecipeResponse | undefined> {
    const [row] = await db.select().from(recipes).where(eq(recipes.id, id));
    return row;
  }

  async createRecipe(
    _input: CreateRecipeRequest,
    generated: Omit<RecipeResponse, "id">,
    userId?: string
  ): Promise<RecipeResponse> {
    const data = { ...generated, userId: userId || null };
    const [row] = await db.insert(recipes).values(data).returning();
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
    },
    userId?: string
  ): Promise<RecommendationResponse> {
    const [created] = await db
      .insert(recipeRecommendations)
      .values({
        pantryText: rec.pantryText,
        preferencesText: rec.preferencesText,
        userId: userId || null,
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

