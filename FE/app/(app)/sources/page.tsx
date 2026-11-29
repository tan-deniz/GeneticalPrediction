import type { Metadata } from "next";
import { Card } from "@/components/ui";

export const metadata: Metadata = { title: "Kaynakça | GeneticalPrediction" };

// Yorumların dayandığı başlıca bilimsel kaynaklar. Yayına almadan önce atıflar yeniden doğrulanmalıdır.
const GROUPS: { title: string; items: string[] }[] = [
  {
    title: "Genetik Bağlam",
    items: [
      "Yoshiura K. ve ark. A SNP in the ABCC11 gene is the determinant of human earwax type. Nature Genetics, 2006; 38: 324–330. (Kulak kiri ve ter kokusu)",
      "Brooks PJ ve ark. The alcohol flushing response: an unrecognized risk factor for esophageal cancer from alcohol consumption. PLoS Medicine, 2009; 6(3): e50. (ALDH2 ve alkolde kızarma)",
      "Enattah NS ve ark. Identification of a variant associated with adult-type hypolactasia. Nature Genetics, 2002; 30: 233–237. (Laktoz toleransı)",
      "Valverde P ve ark. Variants of the melanocyte-stimulating hormone receptor gene are associated with red hair and fair skin in humans. Nature Genetics, 1995; 11: 328–330. (MC1R, çillenme ve güneş tepkisi)",
      "Kim U ve ark. Positional cloning of the human quantitative trait locus underlying taste sensitivity to phenylthiocarbamide. Science, 2003; 299: 1221–1225. (Acı tat algısı)",
      "Eriksson N ve ark. A genetic variant near olfactory receptor genes influences cilantro preference. Flavour, 2012; 1: 22. (Kişniş)",
    ],
  },
  {
    title: "Günlük Yaşantı",
    items: [
      "Watson NF ve ark. Recommended amount of sleep for a healthy adult: a joint consensus statement of the AASM and SRS. Sleep, 2015; 38(6): 843–844. (Uyku süresi)",
      "Dünya Sağlık Örgütü. WHO guidelines on physical activity and sedentary behaviour, 2020. (Hareket)",
    ],
  },
  {
    title: "Mevzuat",
    items: [
      "6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK), md. 6: özel nitelikli kişisel veriler.",
      "Avrupa Birliği Yapay Zeka Tüzüğü (AI Act), md. 5(1)(g): biyometrik verilerden ırk veya etnik köken çıkarımı yasağı.",
    ],
  },
];

export default function SourcesPage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Kaynakça</h1>
      <p className="text-white/75">
        Yorumlar genel bilimsel bilgiye dayanır ve tıbbi teşhis değildir. Kişisel sağlık kararlarınız için bir hekime
        danışın.
      </p>
      {GROUPS.map((group) => (
        <Card key={group.title} title={group.title}>
          <ul className="space-y-3 text-sm text-white/85">
            {group.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
