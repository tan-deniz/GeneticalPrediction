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

// Oturumu her istekte backend doğrular; null = giriş yapılmamış.
export const getUser = cache(async (): Promise<User | null> => {
  const session = (await cookies()).get("session");
  if (!session) return null;

  const response = await fetch(`${API_URL}/api/auth/me`, {
    headers: { Cookie: `session=${session.value}` },
    cache: "no-store",
  });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error(`Session check failed: ${response.status}`);
  return (await response.json()).user;
});

// Korumalı her sayfa bunu layout yerine sayfanın kendisinde çağırmalı.
export async function requireUser(): Promise<User> {
  return (await getUser()) ?? redirect("/login");
}
