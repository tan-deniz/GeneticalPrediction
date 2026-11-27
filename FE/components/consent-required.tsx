import Link from "next/link";
import { Card, buttonClass } from "./ui";

export function ConsentRequired() {
  return (
    <Card title="Açık rıza gerekiyor">
      <p className="mb-4 text-slate-300">
        Genetik ve sağlık bilgilerinizin işlenebilmesi için açık rıza vermeniz gerekiyor. Rızanızı hesap
        sayfanızdan verebilir ve dilediğiniz zaman geri çekebilirsiniz.
      </p>
      <Link href="/account" className={buttonClass}>
        Hesap sayfasına git
      </Link>
    </Card>
  );
}

export function MedicalDisclaimer() {
  return (
    <p role="note" className="rounded-lg border border-amber-500/40 bg-amber-950/40 p-4 text-sm text-amber-200">
      Bu sonuçlar istatistiksel tahminlerdir, <strong>tıbbi teşhis değildir</strong>. Sağlığınızla ilgili
      kararlar için bir hekime veya genetik danışmana başvurun.
    </p>
  );
}
