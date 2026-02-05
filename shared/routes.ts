import { z } from "zod";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

const recipeRequestSchema = z.object({
  dish: z.string().min(2),
  cuisine: z.string().min(2).optional(),
  diet: z.string().min(2).optional(),
  servings: z.number().int().min(1).max(20).optional(),
  timeMinutes: z.number().int().min(5).max(240).optional(),
});

const recommendationRequestSchema = z.object({
  pantryText: z.string().min(3),
  preferencesText: z.string().optional(),
  maxResults: z.number().int().min(1).max(10).optional(),
});

const recipeSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  cuisine: z.string().nullable(),
  diet: z.string().nullable(),
  timeMinutes: z.number().int(),
  servings: z.number().int(),
  ingredientsText: z.string(),
  stepsText: z.string(),
  notes: z.string().nullable(),
});

const recommendationSchema = z.object({
  id: z.number().int(),
  pantryText: z.string(),
  preferencesText: z.string(),
  createdAt: z.string(),
  recipes: z.array(
    z.object({
      id: z.number().int(),
      title: z.string(),
      reason: z.string(),
      missingIngredientsText: z.string(),
      usesOnlyPantry: z.boolean(),
      recipe: z.string(),
    })
  ),
});

export const api = {
  recipes: {
    create: {
      method: "POST" as const,
      path: "/api/recipes",
      input: recipeRequestSchema,
      responses: {
        201: recipeSchema,
        400: errorSchemas.validation,
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/recipes",
      input: z.object({}).optional(),
      responses: {
        200: z.array(recipeSchema),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/recipes/:id",
      responses: {
        200: recipeSchema,
        404: errorSchemas.notFound,
      },
    },
  },
  recommendations: {
    create: {
      method: "POST" as const,
      path: "/api/recommendations",
      input: recommendationRequestSchema,
      responses: {
        201: recommendationSchema,
        400: errorSchemas.validation,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/recommendations/:id",
      responses: {
        200: recommendationSchema,
        404: errorSchemas.notFound,
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type CreateRecipeInput = z.infer<typeof api.recipes.create.input>;
export type RecipeResponse = z.infer<typeof api.recipes.create.responses[201]>;
export type RecipesListResponse = z.infer<typeof api.recipes.list.responses[200]>;
export type CreateRecommendationInput = z.infer<
  typeof api.recommendations.create.input
>;
export type RecommendationResponse = z.infer<
  typeof api.recommendations.create.responses[201]
>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
