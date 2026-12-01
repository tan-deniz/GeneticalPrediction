import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { EXPLICIT_CONSENT_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Açık rıza metni | GeneticalPrediction" };

export default function ConsentPage() {
  return (
    <Card title="Açık rıza metni">
      <div className="space-y-4 text-white/75">
        <p className="text-amber-300">
          Taslaktır ({EXPLICIT_CONSENT_VERSION}); yayından önce bir hukukçu tarafından tamamlanmalıdır.
        </p>
        <p>
          Profilimde beyan ettiğim özellik ve köken bilgilerinin, test cevaplarımın (günlük yaşantı, kalıtsal
          özellikler, sağlık geçmişi, ilaç ve antibiyotik kullanımı dahil) yalnızca bana yorum ve özet sunmak
          amacıyla işlenmesine, ayrıca Genetik Bağlam Testi cevaplarımdan bölge grupları için geçici ve kaba bir özellik
          uyumu yüzdesi ve haritası (köken tahmini değildir) hesaplanmasına rıza veriyorum.
        </p>
        <p>
          Rıza üyelik için zorunlu değildir ve ayarlar sayfasından her zaman geri çekilebilir. Rıza geri çekilirse
          profiliniz ve tüm test cevaplarınız silinir.
        </p>
      </div>
    </Card>
  );
}
