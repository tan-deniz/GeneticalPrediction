import type { Metadata } from "next";
import { Card } from "@/components/ui";
import { PRIVACY_NOTICE_VERSION } from "@/lib/legal";

export const metadata: Metadata = { title: "Aydınlatma metni | GeneticalPrediction" };

export default function PrivacyPage() {
  return (
    <Card title="KVKK aydınlatma metni">
      <div className="space-y-4 text-slate-300">
        <p className="text-amber-300">
          Taslaktır ({PRIVACY_NOTICE_VERSION}); yayından önce bir hukukçu tarafından tamamlanmalıdır.
        </p>
        <p>Hesap için e-posta adresiniz ve şifrenizin özeti (hash) saklanır.</p>
        <p>
          Hesabınızı tamamlarken ad soyad, doğum tarihi, biyolojik cinsiyet, ülke/il ve telefon numaranız
          alınır ve şifrelenmiş olarak saklanır. Doğum tarihi ve biyolojik cinsiyet tahminlerde de
          kullanılabilir. T.C. kimlik numarası istenmez.
        </p>
        <p>
          Açık rıza verirseniz, tahmin için girdiğiniz özellik, aile geçmişi ve beyan ettiğiniz köken
          bilgileri ile sonuçlar şifrelenmiş olarak saklanır.
        </p>
        <p>Hesabınızı istediğiniz an silebilirsiniz; verileriniz hesabınızla birlikte silinir.</p>
        <p>[Veri sorumlusu, hukuki sebep, aktarım ve KVKK md. 11 hakları eklenecek.]</p>
      </div>
    </Card>
  );
}
