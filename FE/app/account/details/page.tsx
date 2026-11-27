import type { Metadata } from "next";
import { LogoutButton } from "@/components/account-actions";
import { DetailsForm } from "@/components/details-form";
import { Card } from "@/components/ui";
import type { AccountDetails } from "@/lib/account";
import { apiGetData, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Kişisel bilgiler | GeneticalPrediction" };

export default async function DetailsPage() {
  const user = await requireUser({ allowIncomplete: true });
  const data = await apiGetData<{ details: AccountDetails | null }>("/auth/details");
  const onboarding = !user.onboarded;

  return (
    <>
      <Card title={onboarding ? "Hesabınızı tamamlayın" : "Kişisel bilgiler"}>
        {onboarding && (
          <p className="mb-6 text-slate-300">
            Devam etmeden önce birkaç bilgiye ihtiyacımız var. Bunları daha sonra hesap sayfanızdan
            değiştirebilirsiniz.
          </p>
        )}
        <DetailsForm initial={data?.details ?? null} onboarding={onboarding} />
      </Card>
      {onboarding && <LogoutButton />}
    </>
  );
}
