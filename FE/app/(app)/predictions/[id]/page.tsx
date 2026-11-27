import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConsentRequired, MedicalDisclaimer } from "@/components/consent-required";
import { DeletePredictionButton } from "@/components/delete-prediction-button";
import { Card, linkClass } from "@/components/ui";
import { apiGetData, requireConsentedUser } from "@/lib/session";
import { bloodTypeLabel, formatDate, type BloodTypeResult, type Prediction } from "@/lib/traits";

export const metadata: Metadata = { title: "Tahmin sonucu | GeneticalPrediction" };

const BASIS = {
  parents: "Anne ve babanın kan grubu bilgisine göre hesaplandı.",
  partial: "Ebeveyn bilgisi eksik; eksik kısımlar için genel nüfus sıklıkları kullanıldı.",
  population: "Ebeveyn bilgisi girilmedi; yalnızca genel nüfus sıklıklarına dayanıyor.",
} as const;

function percent(p: number) {
  return p >= 0.995 ? "%100" : p < 0.01 ? "<%1" : `%${Math.round(p * 100)}`;
}

function BloodType({ result }: { result: BloodTypeResult }) {
  return (
    <Card title="Kan grubu">
      <ul className="space-y-3">
        {result.distribution.map(({ value, probability }) => (
          <li key={value}>
            <div className="mb-1 flex justify-between text-sm">
              <span>{bloodTypeLabel(value)}</span>
              <span className="tabular-nums">{percent(probability)}</span>
            </div>
            <div className="h-2 rounded-full bg-slate-800" aria-hidden>
              <div className="h-2 rounded-full bg-cyan-500" style={{ width: `${probability * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-slate-400">{BASIS[result.basis]}</p>
      {result.notes.map((note) => (
        <p key={note} className="mt-2 text-sm text-amber-300">
          {note}
        </p>
      ))}
    </Card>
  );
}

export default async function PredictionPage({ params }: { params: Promise<{ id: string }> }) {
  if (!(await requireConsentedUser())) return <ConsentRequired />;
  const { id } = await params;
  const data = await apiGetData<{ prediction: Prediction }>(`/predictions/${encodeURIComponent(id)}`);
  if (!data) notFound();
  const { prediction } = data;
  const bloodType = prediction.results.find((r) => r.trait === "blood_type");

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Tahmin sonucu</h1>
          <p className="text-sm text-slate-400">
            {formatDate(prediction.createdAt)} · model {prediction.modelVersion}
          </p>
        </div>
        <DeletePredictionButton id={prediction.id} redirectTo="/predictions" />
      </div>
      <MedicalDisclaimer />
      {prediction.status === "FAILED" && (
        <Card title="Tahmin oluşturulamadı">
          <p className="text-slate-300">Bir hata oluştu. Lütfen yeni bir tahmin deneyin.</p>
        </Card>
      )}
      {bloodType && <BloodType result={bloodType} />}
      <Card title="Diğer özellikler ve yatkınlıklar">
        <p className="text-slate-300">
          Göz rengi, saç rengi ve hastalık yatkınlıkları için tahmin modeli hazırlanıyor. Girdiğiniz
          bilgiler saklandı.
        </p>
      </Card>
      <Link href="/predictions" className={linkClass}>
        ← Geçmiş tahminler
      </Link>
    </>
  );
}
