// Tarayıcıdan API çağrısı. Başarılıysa null, değilse gösterilecek hata mesajı döner.
export async function send(method: string, path: string, body?: unknown): Promise<string | null> {
  try {
    const response = await fetch(`/api${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (response.ok) return null;
    const data = await response.json().catch(() => null);
    return data?.error ?? "Beklenmeyen bir hata oluştu.";
  } catch {
    return "Sunucuya ulaşılamadı. Bağlantınızı kontrol edin.";
  }
}
