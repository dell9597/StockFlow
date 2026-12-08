export class HttpError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}
export type Page<T> = { items: T[]; page: number; pageSize: number; total: number };
export async function api<T>(
  path: string,
  options: { signal?: AbortSignal; method?: string; body?: unknown } = {},
): Promise<T> {
  const response = await fetch("/api/" + path, {
    method: options.method,
    signal: options.signal,
    cache: "no-store",
    headers: options.body === undefined ? undefined : { "Content-Type": "application/json" },
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
  if (!response.ok) {
    const error = (await response.json().catch(() => null))?.error;
    throw new HttpError(
      response.status,
      error?.code ?? "HTTP_ERROR",
      error?.code === "API_DISABLED"
        ? "API ปิดใช้งานในสภาพแวดล้อมนี้"
        : response.status === 401
          ? "กรุณาเปิดผ่านเบราว์เซอร์ทดสอบที่มีสิทธิ์"
          : error?.issues
              ?.map((i: { path: string[]; message: string }) => i.path.join(".") + " " + i.message)
              .join(", ") ||
            error?.message ||
            "Request failed",
    );
  }
  return (await response.json()).data;
}
export function params(values: Record<string, string | number | undefined>) {
  return new URLSearchParams(
    Object.entries(values)
      .filter(([, v]) => v !== undefined && v !== "")
      .map(([k, v]) => [k, String(v)]),
  ).toString();
}
export function retryRead(count: number, error: Error) {
  return (
    count < 1 && (!(error instanceof HttpError) || [502, 504, 429, 500].includes(error.status))
  );
}
export function minor(amount: string) {
  const n = Number(amount.replace(".", ""));
  if (!Number.isSafeInteger(n)) throw new Error("Amount exceeds the supported display range");
  return n;
}
