import type { Metadata } from "next";
import Link from "next/link";
import { ConsentToggle, DeleteAccountForm, LogoutButton } from "@/components/account-actions";
import { Card, buttonClass, linkClass, secondaryButtonClass } from "@/components/ui";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Hesabım | GeneticalPrediction" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <Card title="Hesabım">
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
