// Типы данных, которыми обмениваются фронтенд и бэкенд (совпадают со схемами FastAPI)

export type Stage = "pre" | "hospital" | "post";
export type Gender = "Женский" | "Мужской";
export type Activity = "Лежачий" | "Малоподвижный" | "Активный";
export type Side = "Правая" | "Левая";

export interface User {
  id: number;
  name: string;
  phone: string;
  has_profile: boolean;
}

export interface LoginOut {
  token: string;
  user: User;
}

export interface ProfileIn {
  gender: Gender;
  age: number;
  height: number;
  weight: number;
  activity: Activity;
  side: Side;
  household: "Один" | "С семьей";
  stairs: "Да" | "Нет";
  bath: "Ванна" | "Душ";
  stage: Stage;
  surgery_date: string | null;
  caregiver_name: string | null;
  caregiver_phone: string | null;
}

export interface Profile extends ProfileIn {
  stage_label: string;
  day_label: string;
  message: string;
}

export interface ChecklistItem {
  key: string;
  title: string | null;
  text: string;
  done: boolean;
}

export type ListName = "today" | "rehab" | "prep";

export interface Checklist {
  list_name: ListName;
  day: string | null;
  items: ChecklistItem[];
  done: number;
  total: number;
}

export interface Material {
  id: string;
  category: string;
  kind: "Видео" | "Статья" | "Чек-лист";
  title: string;
  duration: string;
  icon: string;
  color: string;
  body: string;
  why: string;
}

export interface RoadmapStage {
  key: Stage;
  label: string;
  time: string;
  icon: string;
  todo: string[];
  expect: string;
  status: "done" | "now" | "next";
}

export interface Roadmap {
  current: Stage;
  stages: RoadmapStage[];
}

export interface CaregiverSection {
  key: string;
  tab: string;
  title: string;
  steps: string[];
  note: string;
}

export interface Caregiver {
  caregiver_name: string | null;
  caregiver_phone: string | null;
  sections: CaregiverSection[];
}

export interface CheckIn {
  id: number;
  pain: number;
  mood: number;
  note: string | null;
  created_at: string;
}

export interface CheckInIn {
  pain: number;
  mood: number;
  note?: string;
}
