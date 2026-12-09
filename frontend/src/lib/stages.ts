import type { Stage } from "../types";

// Цвета этапов — как в макете
export const STAGE_META: Record<Stage, { label: string; bg: string; soft: string; text: string; ring: string }> = {
  pre: { label: "До операции", bg: "bg-sky-500", soft: "bg-sky-100", text: "text-sky-800", ring: "ring-sky-300" },
  hospital: { label: "В стационаре", bg: "bg-indigo-500", soft: "bg-indigo-100", text: "text-indigo-800", ring: "ring-indigo-300" },
  post: { label: "Дома", bg: "bg-teal", soft: "bg-teal/15", text: "text-teal-800", ring: "ring-teal/40" },
};

export const ORDER: Stage[] = ["pre", "hospital", "post"];
