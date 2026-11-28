import type { Metadata } from "next";
import Link from "next/link";
import { Card, linkClass } from "@/components/ui";
import { SEXES, formatBirthDate, formatPhone, type AccountDetails } from "@/lib/account";
import { apiGetData, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Hesabım | GeneticalPrediction" };

export default async function AccountPage() {
  const user = await requireUser();
  const details = (await apiGetData<{ details: AccountDetails | null }>("/auth/details"))?.details;
  return (
    <>
      <h1 className="text-2xl font-bold">Hesabım</h1>
      <Card title={details?.fullName ?? "Hesap"}>
        <p className="break-all text-white/75">{user.email}</p>
        <p className="mt-4 text-sm">
          <Link href="/dashboard" className={linkClass}>← Ana sayfa</Link>
          {" · "}
          <Link href="/settings" className={linkClass}>Ayarlar</Link>
        </p>
      </Card>
      {details && (
        <Card title="Kişisel bilgiler">
          <dl className="mb-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-white/60">Doğum tarihi</dt>
            <dd>{formatBirthDate(details.birthDate)}</dd>
            <dt className="text-white/60">Biyolojik cinsiyet</dt>
            <dd>{SEXES[details.sex]}</dd>
            <dt className="text-white/60">İkamet</dt>
            <dd>{details.city}, {details.country}</dd>
            <dt className="text-white/60">Telefon</dt>
            <dd>{formatPhone(details.phone)}</dd>
          </dl>
          <Link href="/account/details" className={linkClass}>Bilgilerimi düzenle</Link>
        </Card>
      )}
    </>
  );
}
