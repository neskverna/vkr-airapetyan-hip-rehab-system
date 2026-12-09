import { useAuth } from "../store/auth";

const API_URL = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Переводит ошибку FastAPI (строка или список ошибок валидации) в понятный текст
function detailToText(detail: unknown): string | null {
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((d) => (typeof d?.msg === "string" ? d.msg.replace(/^Value error, /, "") : ""))
      .filter(Boolean)
      .join(". ");
  }
  return null;
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = useAuth.getState().token;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(0, "Нет связи с сервером. Проверьте подключение и попробуйте ещё раз.");
  }

  if (!res.ok) {
    let message = `Ошибка сервера (${res.status})`;
    try {
      message = detailToText((await res.json())?.detail) || message;
    } catch {
      /* тело ответа не JSON */
    }
    // Токен больше не действителен — выходим, роутер отправит на страницу входа
    if (res.status === 401) useAuth.getState().logout();
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}
