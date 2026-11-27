import type { Metadata } from "next";
import { ConsentRequired } from "@/components/consent-required";
import { PredictionWizard } from "@/components/prediction-wizard";
import { Card } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import type { Profile } from "@/lib/traits";

export const metadata: Metadata = { title: "Yeni tahmin | GeneticalPrediction" };

export default async function NewPredictionPage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const profile = (await apiGetData<{ profile: Profile | null }>("/profile"))?.profile;
  return (
    <Card title="Yeni tahmin">
      <PredictionWizard
        initial={{
          self: profile?.self ?? {},
          mother: {},
          father: {},
          ancestry: profile?.ancestry ?? [],
          familyHistory: [],
        }}
      />
    </Card>
  );
}
