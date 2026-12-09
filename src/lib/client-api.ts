export class ApiClientError extends Error {
  constructor(message: string, public status: number, public details?: Record<string, unknown>) { super(message); }
}

export async function api<T = unknown>(url: string, init?: { method?: string; body?: unknown; formData?: FormData }): Promise<T> {
  const res = await fetch(url, {
    method: init?.method ?? (init?.body || init?.formData ? "POST" : "GET"),
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
    body: init?.formData ?? (init?.body ? JSON.stringify(init.body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiClientError(data.error ?? "Request failed", res.status, data.details);
  return data as T;
}

export async function uploadImage(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  return (await api<{ url: string }>("/api/uploads", { formData: fd })).url;
}

/** Maps server field errors onto react-hook-form. */
export function applyServerErrors(e: unknown, setError: (name: never, o: { message: string }) => void) {
  if (e instanceof ApiClientError && e.details) {
    for (const [k, v] of Object.entries(e.details)) if (typeof v === "string") setError(k as never, { message: v });
  }
}
