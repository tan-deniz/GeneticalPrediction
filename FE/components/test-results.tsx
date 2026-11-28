import {
  formatDay,
  type DailyInsights,
  type DailyResponse,
  type Evidence,
  type GeneticInsights,
  type HealthInsights,
} from "@/lib/tests";
import { Card } from "./ui";

const EVIDENCE: Record<Evidence, { label: string; className: string }> = {
  strong: { label: "Güçlü ipucu", className: "bg-lime text-ink" },
  moderate: { label: "Orta düzey ipucu", className: "bg-lavender text-ink" },
  weak: { label: "Zayıf ipucu", className: "bg-white/20 text-white" },
  none: { label: "Köken göstergesi değil", className: "bg-white/10 text-white/75" },
};

export function DailyResults({ day, insights }: { day: string; insights: DailyInsights }) {
  return (
    <Card title={`Günün özeti · ${formatDay(day)}`}>
      <p className="text-lg font-semibold">{insights.summary}</p>
      {insights.score !== null && (
        <p className="mt-1 text-sm text-white/60">Ruh hali, enerji, stres ve uyku kalitesine göre genel hissiyat: {insights.score}/5</p>
      )}
      {insights.tips.length > 0 && (
        <ul className="mt-5 space-y-3">
          {insights.tips.map((tip) => (
            <li key={tip.text} className="flex gap-3">
              <span
                aria-hidden
                className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  tip.tone === "good" ? "bg-lime text-ink" : "bg-lavender text-ink"
                }`}
              >
                {tip.tone === "good" ? "✓" : "!"}
              </span>
              <span className="text-white/85">
                <span className="sr-only">{tip.tone === "good" ? "İyi: " : "Öneri: "}</span>
                {tip.text}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

export function DailyHistory({ history, today }: { history: DailyResponse["history"]; today: string }) {
  const past = history.filter((entry) => entry.day !== today);
  if (past.length === 0) return null;
  return (
    <Card title="Önceki günler">
      <ul className="divide-y divide-white/10">
        {past.map((entry) => (
          <li key={entry.day} className="py-3">
            <p className="font-medium">{formatDay(entry.day)}</p>
            <p className="mt-0.5 text-sm text-white/60">
              {[
                entry.mood !== null && `Ruh hali ${entry.mood}/5`,
                entry.energy !== null && `Enerji ${entry.energy}/5`,
                entry.stress !== null && `Stres ${entry.stress}/5`,
                entry.sleepHours !== null && `Uyku ${entry.sleepHours} sa`,
              ]
                .filter(Boolean)
                .join(" · ") || "Detay girilmedi"}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function GeneticResults({ insights }: { insights: GeneticInsights }) {
  return (
    <>
      <Card title="Özelliklerinizin bilimsel bağlamı">
        {insights.items.length === 0 ? (
          <p className="text-white/75">Henüz yanıtlanmış soru yok.</p>
        ) : (
          <ul className="space-y-5">
            {insights.items.map((item) => (
              <li key={item.id} className="space-y-2">
                <p className="text-sm text-white/60">{item.title}</p>
                <p className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{item.answer}</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-medium ${EVIDENCE[item.evidence].className}`}>
                    {EVIDENCE[item.evidence].label}
                  </span>
                </p>
                <p className="text-white/80">{item.text}</p>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <p role="note" className="rounded-2xl border border-white/15 p-4 text-sm text-white/75">
        {insights.note}
      </p>
    </>
  );
}

function Tile({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-4">
      <p className="text-2xl font-bold text-lime">{value}</p>
      <p className="mt-1 text-xs text-white/70">{label}</p>
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} className="rounded-full bg-white/15 px-3 py-1 text-sm">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function HealthResults({ insights }: { insights: HealthInsights }) {
  const { summary } = insights;
  const tiles: [number | null, string][] = [
    [summary.chronicCount, "Kronik hastalık"],
    [summary.surgeryCount, "Ameliyat"],
    [summary.medicationCount, "Düzenli ilaç"],
    [summary.hospitalizations, "Son 5 yılda yatış"],
    [summary.antibioticsYear, "Son 12 ayda antibiyotik kürü"],
    [summary.antibioticsLifetime, "Toplam antibiyotik kürü (tahmini)"],
  ];
  const shown = tiles.filter((tile): tile is [number, string] => tile[0] !== null);

  return (
    <>
      <Card title="Sağlık özeti">
        {shown.length === 0 ? (
          <p className="text-white/75">Henüz yanıtlanmış soru yok.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shown.map(([value, label]) => (
              <Tile key={label} value={value} label={label} />
            ))}
          </div>
        )}

        {(insights.chronic.length > 0 || insights.allergies.length > 0) && (
          <div className="mt-6 space-y-4">
            {insights.chronic.length > 0 && (
              <div>
                <p className="mb-2 text-sm text-white/60">Kronik hastalıklar</p>
                <Chips items={insights.chronic} />
              </div>
            )}
            {insights.allergies.length > 0 && (
              <div>
                <p className="mb-2 text-sm text-white/60">Alerjiler</p>
                <Chips items={insights.allergies} />
              </div>
            )}
          </div>
        )}

        {insights.surgeries.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm text-white/60">Ameliyatlar</p>
            <ul className="space-y-1">
              {insights.surgeries.map((s, i) => (
                <li key={i}>
                  {s.name} <span className="text-white/60">({s.year})</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {insights.medications.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-sm text-white/60">İlaçlar</p>
            <ul className="space-y-1">
              {insights.medications.map((m, i) => (
                <li key={i}>
                  {m.name} {m.duration && <span className="text-white/60">· {m.duration}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      {insights.notes.length > 0 && (
        <Card title="Dikkat edilecekler">
          <ul className="space-y-3">
            {insights.notes.map((note) => (
              <li key={note.text} className="flex gap-3">
                <span aria-hidden className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-lavender text-xs font-bold text-ink">
                  !
                </span>
                <span className="text-white/85">{note.text}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  );
}
