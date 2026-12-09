// Маска телефона: +7 (900) 123-45-67
export function formatPhone(raw: string): string {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("8") || d.startsWith("7")) d = d.slice(1);
  d = d.slice(0, 10);
  if (!d) return "";
  let out = "+7 (" + d.slice(0, 3);
  if (d.length >= 3) out += ")";
  if (d.length > 3) out += " " + d.slice(3, 6);
  if (d.length > 6) out += "-" + d.slice(6, 8);
  if (d.length > 8) out += "-" + d.slice(8, 10);
  return out;
}

export const phoneDigits = (s: string) => s.replace(/\D/g, "").replace(/^[78]/, "");

export function greeting(date = new Date()): string {
  const h = date.getHours();
  if (h < 5) return "Доброй ночи";
  if (h < 12) return "Доброе утро";
  if (h < 18) return "Добрый день";
  return "Добрый вечер";
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" }) {
  return new Date(iso).toLocaleDateString("ru-RU", opts);
}

export function todayLabel() {
  return new Date().toLocaleDateString("ru-RU", { weekday: "long", day: "numeric", month: "long" });
}

export const MOODS = ["😣", "😕", "😐", "🙂", "😊"];
export const MOOD_LABELS = ["Очень плохо", "Плохо", "Нормально", "Хорошо", "Отлично"];

export const painTone = (pain: number) =>
  pain <= 3
    ? { text: "text-teal", bar: "bg-teal", label: "лёгкая" }
    : pain <= 6
      ? { text: "text-amber-600", bar: "bg-amber-500", label: "умеренная" }
      : { text: "text-rose-600", bar: "bg-rose-500", label: "сильная" };
