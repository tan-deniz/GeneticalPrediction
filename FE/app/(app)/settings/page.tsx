import type { Metadata } from "next";
import Link from "next/link";
import {
  ConsentToggle,
  DeleteAccountForm,
  LogoutButton,
  ResetDataButton,
} from "@/components/account-actions";
import { Card, linkClass } from "@/components/ui";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Ayarlar | GeneticalPrediction" };

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <>
      <h1 className="text-2xl font-semibold">Ayarlar</h1>

      <Card title="Hesap">
        <p className="mb-4 break-all text-slate-300">{user.email}</p>
        <ul className="mb-5 space-y-1">
          <li>
            <Link href="/account/details" className={linkClass}>Kişisel bilgilerimi düzenle</Link>
          </li>
          {user.explicitConsent && (
            <li>
              <Link href="/profile" className={linkClass}>Profilimi düzenle</Link>
            </li>
          )}
        </ul>
        <LogoutButton />
      </Card>

      <Card title="Açık rıza">
        <p className="mb-3">
          <Link href="/consent" className={linkClass}>Açık rıza metnini oku</Link>
        </p>
        <ConsentToggle granted={user.explicitConsent} />
      </Card>

      {user.explicitConsent && (
        <Card title="Verileri sıfırla">
          <ResetDataButton />
        </Card>
      )}

      <Card title="Hesabı sil">
        <DeleteAccountForm />
      </Card>
    </>
  );
}
