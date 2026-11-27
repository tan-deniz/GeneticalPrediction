import type { Metadata } from "next";
import Link from "next/link";
import { ConsentToggle, DeleteAccountForm, LogoutButton } from "@/components/account-actions";
import { Card, buttonClass, linkClass, secondaryButtonClass } from "@/components/ui";
import { SEXES, formatBirthDate, formatPhone, type AccountDetails } from "@/lib/account";
import { apiGetData, requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Hesabım | GeneticalPrediction" };

export default async function AccountPage() {
  const user = await requireUser();
  const details = (await apiGetData<{ details: AccountDetails | null }>("/auth/details"))?.details;
  return (
    <>
      <Card title={details ? `Merhaba, ${details.fullName}` : "Hesabım"}>
        <p className="mb-4 break-all text-slate-300">{user.email}</p>
        {user.explicitConsent && (
          <nav className="mb-4 flex flex-wrap gap-3">
            <Link href="/predictions/new" className={buttonClass}>Yeni tahmin</Link>
            <Link href="/predictions" className={secondaryButtonClass}>Geçmiş tahminler</Link>
            <Link href="/profile" className={secondaryButtonClass}>Profil</Link>
          </nav>
        )}
        <LogoutButton />
      </Card>
      {details && (
        <Card title="Kişisel bilgiler">
          <dl className="mb-4 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
            <dt className="text-slate-400">Doğum tarihi</dt>
            <dd>{formatBirthDate(details.birthDate)}</dd>
            <dt className="text-slate-400">Biyolojik cinsiyet</dt>
            <dd>{SEXES[details.sex]}</dd>
            <dt className="text-slate-400">İkamet</dt>
            <dd>{details.city}, {details.country}</dd>
            <dt className="text-slate-400">Telefon</dt>
            <dd>{formatPhone(details.phone)}</dd>
          </dl>
          <Link href="/account/details" className={linkClass}>Bilgilerimi düzenle</Link>
        </Card>
      )}
      <Card title="Açık rıza">
        <p className="mb-3">
          <Link href="/consent" className={linkClass}>Açık rıza metnini oku</Link>
        </p>
        <ConsentToggle granted={user.explicitConsent} />
      </Card>
      <Card title="Hesabı sil">
        <DeleteAccountForm />
      </Card>
    </>
  );
}
