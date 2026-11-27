import type { Metadata } from "next";
import { ConsentRequired } from "@/components/consent-required";
import { ProfileForm } from "@/components/profile-form";
import { Card } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import type { Profile } from "@/lib/traits";

export const metadata: Metadata = { title: "Profil | GeneticalPrediction" };

export default async function ProfilePage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const data = await apiGetData<{ profile: Profile | null }>("/profile");
  return (
    <Card title="Profil">
      <p className="mb-6 text-sm text-slate-300">
        Bu bilgiler şifreli saklanır ve yeni tahmin formunu önceden doldurur.
      </p>
      <ProfileForm initial={data?.profile ?? { self: {}, ancestry: [] }} />
    </Card>
  );
}
