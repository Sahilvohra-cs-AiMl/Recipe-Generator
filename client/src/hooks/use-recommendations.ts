import { useMutation, useQuery } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateRecommendationRequest } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useRecommendation(id: number) {
  return useQuery({
    queryKey: [api.recommendations.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.recommendations.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch recommendation");
      const json = await res.json();
      return parseWithLogging(api.recommendations.get.responses[200], json, "recommendations.get");
    },
    enabled: Number.isFinite(id) && id > 0,
  });
}

export function useCreateRecommendation() {
  return useMutation({
    mutationFn: async (input: CreateRecommendationRequest) => {
      const schema = api.recommendations.create.input.extend({
        maxResults: z.coerce.number().int().min(1).max(10).optional(),
      });
      const validated = schema.parse(input as any);

      const res = await fetch(api.recommendations.create.path, {
        method: api.recommendations.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = parseWithLogging(
            api.recommendations.create.responses[400],
            await res.json(),
            "recommendations.create.400",
          );
          throw new Error(err.message);
        }
        throw new Error("Failed to create recommendations");
      }

      const json = await res.json();
      return parseWithLogging(api.recommendations.create.responses[201], json, "recommendations.create.201");
    },
  });
}
