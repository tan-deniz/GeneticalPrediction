import type { Metadata } from "next";
import Link from "next/link";
import { ConsentRequired, MedicalDisclaimer } from "@/components/consent-required";
import { FindingsList } from "@/components/findings";
import { Card, linkClass } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import { TEST_INFO, type ResultsResponse } from "@/lib/tests";

export const metadata: Metadata = { title: "Sonuçlar | GeneticalPrediction" };

export default async function ResultsPage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const results = await apiGetData<ResultsResponse>("/results");
  if (!results) throw new Error("Results unavailable");
  return (
    <>
      <h1 className="text-2xl font-bold">Sonuçlar</h1>
      <MedicalDisclaimer />
      <Card title="Bulgular özeti">
        <FindingsList results={results} withLinks />
      </Card>
      {results.missing.length > 0 && (
        <Card title="Eksik testler">
          <p className="mb-3 text-sm text-white/70">Şu testleri çözdüğünüzde özete dahil edilir:</p>
          <ul className="space-y-1 text-sm">
            {results.missing.map((key) => (
              <li key={key}>
                <Link href={`/tests/${key}`} className={linkClass}>
                  {TEST_INFO[key].title}
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
