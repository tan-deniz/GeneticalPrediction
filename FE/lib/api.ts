// Tarayıcıdan API çağrısı (Next, /api/* isteklerini backend'e iletir).
export async function sendJson<T>(
  method: string,
  path: string,
  body?: unknown,
): Promise<{ error: string | null; data: T | null }> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = response.status === 204 ? null : await response.json().catch(() => null);
    if (response.ok) return { error: null, data };
    return { error: data?.error ?? "Beklenmeyen bir hata oluştu.", data: null };
  } catch {
    return { error: "Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.", data: null };
  }
}

// Başarılıysa null, değilse gösterilecek hata mesajı döner.
export async function send(method: string, path: string, body?: unknown): Promise<string | null> {
  return (await sendJson(method, path, body)).error;
}
