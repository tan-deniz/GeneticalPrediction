import Link from "next/link";
import { linkClass } from "@/components/ui";
import { TEST_INFO, type ResultsResponse } from "@/lib/tests";

// Bulgular özeti: her test için tek paragraf. Ayrıntı, ilgili test sayfasındadır.
export function FindingsList({ results, withLinks = false }: { results: ResultsResponse; withLinks?: boolean }) {
  if (!results.findings.length) {
    return <p className="text-white/70">Henüz bulgu yok. Bir test çözdüğünüzde özet burada görünür.</p>;
  }
  return (
    <ul className="space-y-4">
      {results.findings.map((finding) => (
        <li key={finding.test}>
          <p className="text-sm font-semibold text-lime">{finding.title}</p>
          <p className="mt-1 text-white/85">{finding.text}</p>
          {withLinks && (
            <Link href={`/tests/${finding.test}`} className={`${linkClass} mt-1 inline-block text-sm`}>
              {TEST_INFO[finding.test].title} ayrıntıları
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}
