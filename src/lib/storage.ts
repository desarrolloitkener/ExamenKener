export const STORAGE_KEYS = {
  name: "oe_name",
  attemptId: "oe_attemptId",
  startedAt: "oe_startedAt",
  answers: "oe_answers",
} as const;

export function clearAttemptStorage() {
  if (typeof window === "undefined") return;
  for (const k of Object.values(STORAGE_KEYS)) localStorage.removeItem(k);
}

export function safeJsonParse<T>(value: string | null): T | undefined {
  if (!value) return undefined;
  try {
    return JSON.parse(value) as T;
  } catch {
    return undefined;
  }
}

