import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { Card } from "@/components/ui";
import { getUser } from "@/lib/session";

export const metadata: Metadata = { title: "Giriş yap | GeneticalPrediction" };

export default async function Page() {
  if (await getUser()) redirect("/account");
  return (
    <Card title="Giriş yap">
      <AuthForm mode="login" />
    </Card>
  );
}
