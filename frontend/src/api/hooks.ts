import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "./endpoints";
import { useAuth } from "../store/auth";
import type { Checklist, ProfileIn, User } from "../types";

// Ключи кэша React Query
export const keys = {
  me: ["me"] as const,
  profile: ["profile"] as const,
  list: (name: string) => ["checklist", name] as const,
  categories: ["categories"] as const,
  materials: (category: string, q: string) => ["materials", category, q] as const,
  material: (id: string) => ["material", id] as const,
  recommendations: ["recommendations"] as const,
  roadmap: ["roadmap"] as const,
  caregiver: ["caregiver"] as const,
  checkins: ["checkins"] as const,
};

export function useMe() {
  const token = useAuth((s) => s.token);
  return useQuery({ queryKey: [...keys.me, token], queryFn: api.me, enabled: !!token });
}

export const useProfile = (enabled = true) =>
  useQuery({ queryKey: keys.profile, queryFn: api.profile, enabled });

export function useSaveProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: ProfileIn) => api.saveProfile(data),
    onSuccess: (profile) => {
      // Ответы анкеты влияют почти на всё — сбрасываем кэш целиком
      qc.removeQueries({ predicate: (q) => q.queryKey[0] !== "me" });
      qc.setQueryData(keys.profile, profile);
      // Сразу отмечаем, что анкета есть, иначе роутер успеет вернуть на /onboarding
      qc.setQueriesData<User>({ queryKey: keys.me }, (old) => (old ? { ...old, has_profile: true } : old));
    },
  });
}

export const useToday = () => useQuery({ queryKey: keys.list("today"), queryFn: api.today });

export const useChecklist = (kind: "rehab" | "prep") =>
  useQuery({ queryKey: keys.list(kind), queryFn: () => api.checklist(kind) });

// Отметка пункта: сразу меняем галочку в интерфейсе, затем подтверждаем ответом сервера
export function useToggle(list: "today" | "rehab" | "prep") {
  const qc = useQueryClient();
  const key = keys.list(list);
  return useMutation({
    mutationFn: (itemKey: string) =>
      list === "today" ? api.toggleToday(itemKey) : api.toggleChecklist(list, itemKey),
    onMutate: async (itemKey) => {
      await qc.cancelQueries({ queryKey: key });
      const prev = qc.getQueryData<Checklist>(key);
      if (prev) {
        const items = prev.items.map((i) => (i.key === itemKey ? { ...i, done: !i.done } : i));
        qc.setQueryData<Checklist>(key, { ...prev, items, done: items.filter((i) => i.done).length });
      }
      return { prev };
    },
    onError: (_e, _k, ctx) => ctx?.prev && qc.setQueryData(key, ctx.prev),
    onSuccess: (data) => qc.setQueryData(key, data),
  });
}

export const useCategories = () =>
  useQuery({ queryKey: keys.categories, queryFn: api.categories, staleTime: Infinity });

export const useMaterials = (category: string, q: string) =>
  useQuery({
    queryKey: keys.materials(category, q),
    queryFn: () => api.materials(category, q),
    placeholderData: (prev) => prev,
  });

export const useMaterial = (id: string | null) =>
  useQuery({ queryKey: keys.material(id ?? ""), queryFn: () => api.material(id!), enabled: !!id });

export const useRecommendations = () =>
  useQuery({ queryKey: keys.recommendations, queryFn: api.recommendations });

export const useRoadmap = () => useQuery({ queryKey: keys.roadmap, queryFn: api.roadmap });

export const useCaregiver = () => useQuery({ queryKey: keys.caregiver, queryFn: api.caregiver });

export const useCheckins = () => useQuery({ queryKey: keys.checkins, queryFn: () => api.checkins(14) });

export function useAddCheckin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: api.addCheckin,
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.checkins }),
  });
}
