import { request } from "./client";
import type {
  Caregiver,
  CheckIn,
  CheckInIn,
  Checklist,
  LoginOut,
  Material,
  Profile,
  ProfileIn,
  Roadmap,
  User,
} from "../types";

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) });

export const api = {
  login: (phone: string, name: string) => post<LoginOut>("/auth/login", { phone, name }),
  me: () => request<User>("/auth/me"),
  logout: () => post<void>("/auth/logout"),

  profile: () => request<Profile>("/profile"),
  saveProfile: (data: ProfileIn) =>
    request<Profile>("/profile", { method: "PUT", body: JSON.stringify(data) }),

  today: () => request<Checklist>("/plan/today"),
  toggleToday: (key: string) => post<Checklist>(`/plan/today/${key}/toggle`),
  checklist: (kind: "rehab" | "prep") => request<Checklist>(`/checklists/${kind}`),
  toggleChecklist: (kind: "rehab" | "prep", key: string) =>
    post<Checklist>(`/checklists/${kind}/${key}/toggle`),

  categories: () => request<string[]>("/materials/categories"),
  materials: (category: string, q: string) =>
    request<Material[]>(`/materials?${new URLSearchParams({ category, ...(q ? { q } : {}) })}`),
  material: (id: string) => request<Material>(`/materials/${encodeURIComponent(id)}`),
  recommendations: () => request<Material[]>("/recommendations"),

  roadmap: () => request<Roadmap>("/roadmap"),
  caregiver: () => request<Caregiver>("/caregiver"),

  checkins: (limit = 14) => request<CheckIn[]>(`/checkins?limit=${limit}`),
  addCheckin: (data: CheckInIn) => post<CheckIn>("/checkins", data),
};
