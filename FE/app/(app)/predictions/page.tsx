import type { Metadata } from "next";
import Link from "next/link";
import { ConsentRequired } from "@/components/consent-required";
import { DeletePredictionButton } from "@/components/delete-prediction-button";
import { Card, buttonClass, linkClass } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import { formatDate, type PredictionSummary } from "@/lib/traits";

export const metadata: Metadata = { title: "Geçmiş tahminler | GeneticalPrediction" };

const STATUS = { PENDING: "Bekliyor", COMPLETED: "Tamamlandı", FAILED: "Başarısız" } as const;

export default async function PredictionsPage() {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const data = await apiGetData<{ predictions: PredictionSummary[] }>("/predictions");
  const predictions = data?.predictions ?? [];
  return (
    <Card title="Geçmiş tahminler">
      <Link href="/predictions/new" className={`${buttonClass} mb-6`}>
        Yeni tahmin
      </Link>
      {predictions.length === 0 ? (
        <p className="text-white/75">Henüz tahmininiz yok.</p>
      ) : (
        <ul className="divide-y divide-white/10">
          {predictions.map((p) => (
            <li key={p.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <Link href={`/predictions/${p.id}`} className={linkClass}>
                  {formatDate(p.createdAt)}
                </Link>
                <p className="text-xs text-white/60">{STATUS[p.status]}</p>
              </div>
              <DeletePredictionButton id={p.id} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
