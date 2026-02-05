import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateRecipeRequest } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useRecipes() {
  return useQuery({
    queryKey: [api.recipes.list.path],
    queryFn: async () => {
      const res = await fetch(api.recipes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch recipes");
      const json = await res.json();
      return parseWithLogging(api.recipes.list.responses[200], json, "recipes.list");
    },
  });
}

export function useRecipe(id: number) {
  return useQuery({
    queryKey: [api.recipes.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.recipes.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch recipe");
      const json = await res.json();
      return parseWithLogging(api.recipes.get.responses[200], json, "recipes.get");
    },
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateRecipe() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateRecipeRequest) => {
      // Coerce numeric form values defensively (even though routes schema expects number)
      const schema = api.recipes.create.input.extend({
        servings: z.coerce.number().int().min(1).max(20).optional(),
        timeMinutes: z.coerce.number().int().min(5).max(240).optional(),
      });
      const validated = schema.parse(input as any);

      const res = await fetch(api.recipes.create.path, {
        method: api.recipes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(api.recipes.create.responses[400], await res.json(), "recipes.create.400");
          throw new Error(err.message);
        }
        throw new Error("Failed to generate recipe");
      }

      const json = await res.json();
      return parseWithLogging(api.recipes.create.responses[201], json, "recipes.create.201");
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: [api.recipes.list.path] });
    },
  });
}
