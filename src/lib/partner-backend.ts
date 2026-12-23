const normalizeBase = (url: string) =>
  url.trim().replace(/\/+$/, "").replace(/\/affiliate$/, "");

export function backendApiBases(): string[] {
  const configured = String(
    process.env.AFFILIATE_API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || "",
  ).trim();
  if (configured) {
    return [normalizeBase(configured)];
  }
  return [
    "http://127.0.0.1:8081/api/v1",
    "https://api.sellerslogin.com/api/v1",
    "https://demoapi.sellerslogin.com/api/v1",
  ];
}

export async function postToBackend<T = Record<string, unknown>>(
  path: string,
  payload: Record<string, unknown>,
  timeoutMs = 10000,
): Promise<{ status: number; ok: boolean; data: T | null }> {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  for (const base of backendApiBases()) {
    try {
      const response = await fetch(`${base}${cleanPath}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const data = (await response.json().catch(() => null)) as T | null;
      // Only fall through on 404/502+ if an endpoint isn't mounted on this host
      if (response.status === 404 || response.status >= 502) {
        continue;
      }
      return { status: response.status, ok: response.ok, data };
    } catch {
      // Try next backend host
    }
  }
  return { status: 503, ok: false, data: null };
}
