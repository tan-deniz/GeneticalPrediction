import Link from "next/link";
import { getUser } from "@/lib/session";
import { buttonClass, secondaryButtonClass } from "@/components/ui";

export default async function Home() {
  const user = await getUser();
  return (
    <>
      <h1 className="text-4xl font-bold tracking-tight">Genetik özellik ve yatkınlık tahmini</h1>
      <p className="text-slate-300">
        Kendi ve aile bilgilerinize göre olası özellikleri ve yatkınlıkları görün. Sonuçlar tıbbi teşhis
        değildir.
      </p>
      <div className="flex flex-wrap gap-3">
        {user ? (
          <Link href="/account" className={buttonClass}>Hesabım</Link>
        ) : (
          <>
            <Link href="/register" className={buttonClass}>Kayıt ol</Link>
            <Link href="/login" className={secondaryButtonClass}>Giriş yap</Link>
          </>
        )}
      </div>
    </>
  );
}
