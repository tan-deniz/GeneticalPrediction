import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { EXPLICIT_CONSENT_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Açık rıza metni | GeneticalPrediction" };

export default function ConsentPage() {
  return (
    <Card title="Açık rıza metni">
      <div className="space-y-4 text-slate-300">
        <p className="text-amber-300">
          Taslaktır ({EXPLICIT_CONSENT_VERSION}); yayından önce bir hukukçu tarafından tamamlanmalıdır.
        </p>
        <p>
          Girdiğim genetik özellik, sağlık, aile geçmişi ve köken bilgilerinin yalnızca tahmin üretmek ve
          sonuçları bana göstermek amacıyla işlenmesine rıza veriyorum.
        </p>
        <p>Rıza üyelik için zorunlu değildir ve hesap sayfasından her zaman geri çekilebilir.</p>
      </div>
    </Card>
  );
}
