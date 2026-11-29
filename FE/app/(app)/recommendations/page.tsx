import type { Metadata } from "next";
import Link from "next/link";
import { ConsentRequired, MedicalDisclaimer } from "@/components/consent-required";
import { Card, linkClass } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import { TEST_INFO, TEST_KEYS, type ResultsResponse } from "@/lib/tests";

export const metadata: Metadata = { title: "Tavsiyeler | GeneticalPrediction" };

export default async function RecommendationsPage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const results = await apiGetData<ResultsResponse>("/results");
  if (!results) throw new Error("Results unavailable");
  const groups = TEST_KEYS.map((key) => ({ key, items: results.recommendations.filter((r) => r.test === key) })).filter(
    (group) => group.items.length > 0,
  );
  return (
    <>
      <h1 className="text-2xl font-bold">Tavsiyeler</h1>
      <MedicalDisclaimer />
      {groups.length === 0 && (
        <Card title="Henüz tavsiye yok">
          <p className="text-white/75">Tavsiyeler çözdüğünüz testlere göre oluşturulur.</p>
          <Link href="/tests" className={`${linkClass} mt-3 inline-block`}>
            Testlere git
          </Link>
        </Card>
      )}
      {groups.map(({ key, items }) => (
        <Card key={key} title={TEST_INFO[key].title}>
          <ul className="space-y-3">
            {items.map((item, index) => (
              <li key={index} className="flex gap-3 text-sm">
                <span aria-hidden className={item.tone === "good" ? "text-lime" : "text-lavender"}>
                  {item.tone === "good" ? "✓" : "•"}
                </span>
                <span className="text-white/85">{item.text}</span>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </>
  );
}
