import Link from "next/link";
import { LEVEL_FILL, LEVEL_LABEL, OriginMap } from "@/components/origin-map";
import { ProgressBar, linkClass } from "@/components/ui";
import type { Origin, OriginLevel } from "@/lib/tests";

const SWATCH: OriginLevel[] = ["high", "medium", "low", "unknown"];

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-white/70">
      {SWATCH.map((level) => (
        <li key={level} className="flex items-center gap-1.5">
          <svg viewBox="0 0 10 10" className="size-3" aria-hidden>
            <rect width="10" height="10" rx="2" className={LEVEL_FILL[level]} />
          </svg>
          {LEVEL_LABEL[level]}
        </li>
      ))}
    </ul>
  );
}

const pct = (value: number | null) => (value === null ? "—" : `%${value}`);

function Groups({ origin, limit }: { origin: Origin; limit?: number }) {
  // Yüzdeye göre azalan; hesaplanamayan (Trace Ancestry) en sonda.
  const sorted = [...origin.regions].sort((a, b) => (b.percent ?? -1) - (a.percent ?? -1));
  const rows = limit ? sorted.slice(0, limit) : sorted;
  return (
    <ul className="space-y-3">
      {rows.map((region) => (
        <li key={region.id}>
          <div className="flex justify-between gap-3 text-sm">
            <span>{region.label}</span>
            <span className="font-semibold tabular-nums text-lime">{pct(region.percent)}</span>
          </div>
          <ProgressBar value={region.percent ?? 0} label={region.label} className="mt-1 h-1.5" />
        </li>
      ))}
    </ul>
  );
}

function NotEnough({ origin }: { origin: Origin | null }) {
  return (
    <p className="text-white/75">
      Harita için Genetik Bağlam Testinde en az {origin?.needed ?? 3} ayırt edici özelliği yanıtlamanız gerekir
      {origin ? ` (şu an ${origin.signalCount}).` : "."}{" "}
      <Link href="/tests/genetic" className={linkClass}>
        Teste git
      </Link>
    </p>
  );
}

// compact: Ana sayfadaki küçük görünüm (harita + etiketler). Tam görünüm: bölge listesi ve madde madde özellikler.
export function OriginSection({ origin, compact = false }: { origin: Origin | null; compact?: boolean }) {
  if (!origin?.enough) return <NotEnough origin={origin} />;

  return (
    <div className="space-y-5">
      <OriginMap origin={origin} />
      <Legend />
      <Groups origin={origin} limit={compact ? 3 : undefined} />
      <p className="text-xs text-amber-300">Geçici gösterge: gerçek bir model veya genetik analiz değildir.</p>

      {compact ? null : (
        <>
          <div>
            <h3 className="mb-2 text-sm font-semibold text-lime">Bu sonucu oluşturan özellikleriniz</h3>
            <ul className="list-disc space-y-3 pl-5 text-sm text-white/85 marker:text-lavender">
              {origin.traits.map((trait) => (
                <li key={trait.id}>
                  <span className="font-medium">{trait.title}</span> — {trait.answer}.
                  <br />
                  <span className="text-white/70">{trait.text.charAt(0).toUpperCase() + trait.text.slice(1)}.</span>
                </li>
              ))}
            </ul>
          </div>

          {origin.neutral.length > 0 && (
            <p className="text-sm text-white/60">
              Köken için ayırt edici olmadığından hesaba katılmayanlar: {origin.neutral.join(" · ")}
            </p>
          )}
        </>
      )}
      {!compact && <p className="text-sm text-amber-300">{origin.note}</p>}
    </div>
  );
}
