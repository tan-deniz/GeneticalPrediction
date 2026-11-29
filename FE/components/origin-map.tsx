import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import world from "world-atlas/countries-110m.json";
import { REGION_OF } from "@/lib/regions";
import type { Origin, OriginLevel } from "@/lib/tests";

const WIDTH = 960;
const HEIGHT = 480;

export const LEVEL_LABEL: Record<OriginLevel, string> = {
  high: "Daha uyumlu",
  medium: "Kısmen uyumlu",
  low: "Zayıf uyum",
  unknown: "Değerlendirilemiyor",
};

// Seviye → dolgu. Renk tek başına anlam taşımasın diye bölge listesi haritanın yanında yazıyla da verilir.
export const LEVEL_FILL: Record<OriginLevel, string> = {
  high: "fill-lime",
  medium: "fill-lime/45",
  low: "fill-white/20",
  unknown: "fill-white/10",
};

const topology = world as unknown as Topology<{ countries: GeometryCollection<{ name: string }> }>;
const countries = (feature(topology, topology.objects.countries).features).filter(
  (country) => country.properties.name !== "Antarctica",
);
const projection = geoNaturalEarth1().fitSize([WIDTH, HEIGHT], { type: "FeatureCollection", features: countries });
const path = geoPath(projection);
// Yol hesabı modül yüklenirken bir kez yapılır.
const shapes = countries.map((country) => ({
  name: country.properties.name,
  region: REGION_OF[country.properties.name] ?? null,
  d: path(country) ?? "",
}));

export function OriginMap({ origin, className = "" }: { origin: Origin; className?: string }) {
  const levelOf = new Map(origin.regions.map((region) => [region.id, region.level]));
  const summary = origin.regions.map((region) => `${region.label}: ${LEVEL_LABEL[region.level]}`).join("; ");
  return (
    <svg
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Bölgelere göre özellik uyumu haritası. ${summary}`}
      className={`h-auto w-full ${className}`}
    >
      {shapes.map((shape) => (
        <path
          key={shape.name}
          d={shape.d}
          className={`${LEVEL_FILL[shape.region ? (levelOf.get(shape.region) ?? "unknown") : "unknown"]} stroke-ink`}
          strokeWidth={0.6}
        >
          <title>{shape.name}</title>
        </path>
      ))}
    </svg>
  );
}
