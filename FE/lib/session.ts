import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type User = {
  id: string;
  email: string;
  createdAt: string;
  explicitConsent: boolean;
};

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// Sunucu bileşenlerinden backend'e, kullanıcının oturum cookie'siyle istek.
export async function apiGet(path: string): Promise<{ status: number; data: unknown }> {
  const session = (await cookies()).get("session");
  const response = await fetch(`${API_URL}/api${path}`, {
    headers: session ? { Cookie: `session=${session.value}` } : {},
    cache: "no-store",
  });
  if (response.status >= 500) throw new Error(`API ${path} failed: ${response.status}`);
  return { status: response.status, data: await response.json() };
}

// Oturumu her istekte backend doğrular; null = giriş yapılmamış.
export const getUser = cache(async (): Promise<User | null> => {
  if (!(await cookies()).has("session")) return null;
  const { status, data } = await apiGet("/auth/me");
  if (status === 401) return null;
  if (status !== 200) throw new Error(`Session check failed: ${status}`);
  return (data as { user: User }).user;
});

// Korumalı her sayfa bunu layout yerine sayfanın kendisinde çağırmalı.
export async function requireUser(): Promise<User> {
  return (await getUser()) ?? redirect("/login");
}

// Genetik/sağlık verisi gösteren sayfalar için: oturum + açık rıza.
// Rıza yoksa null döner; sayfa <ConsentRequired /> göstermeli.
export async function requireConsentedUser(): Promise<User | null> {
  const user = await requireUser();
  return user.explicitConsent ? user : null;
}

// requireConsentedUser'dan sonra kullanılır. 404 → null.
export async function apiGetData<T>(path: string): Promise<T | null> {
  const { status, data } = await apiGet(path);
  if (status === 404) return null;
  if (status === 401) redirect("/login");
  if (status !== 200) throw new Error(`API ${path} failed: ${status}`);
  return data as T;
}
