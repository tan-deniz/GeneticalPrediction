import { useId } from "react";

// GeneticalPrediction'a özel marka öğeleri: logo işareti, yazı logosu ve DNA arka plan çizimi.

export function LogoMark({ className = "size-16" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="GeneticalPrediction">
      <rect width="64" height="64" rx="18" className="fill-lavender-deep" />
      <g fill="none" strokeLinecap="round" strokeWidth="4">
        <path d="M22 12c0 14 20 14 20 28s-20 14-20 12" className="stroke-white" />
        <path d="M42 12c0 14-20 14-20 28s20 14 20 12" className="stroke-lime" />
      </g>
      <g strokeLinecap="round" strokeWidth="3" className="stroke-white/70">
        <path d="M26 21h12M26 43h12" />
      </g>
    </svg>
  );
}

export function Wordmark({ className = "text-4xl" }: { className?: string }) {
  return (
    <p className={`font-bold italic leading-none tracking-tight ${className}`}>
      <span className="text-lavender">Genetical</span>
      <span className="text-lime">Prediction</span>
    </p>
  );
}

// Çift sarmal: iki dalga ve aralarındaki basamaklar. Süs amaçlıdır, ekran okuyuculardan gizlenir.
export function DnaArt({ className = "" }: { className?: string }) {
  // Gradyan kimlikleri çizim başına benzersiz olmalı: gizli (display:none) bir kopyanın
  // gradyanı, aynı kimlikli görünür kopyaların dolgusunu bozar.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const gradA = `dna-a-${uid}`;
  const gradB = `dna-b-${uid}`;
  const height = 900;
  const turns = 3.2;
  const amplitude = 110;
  const center = 200;
  const wave = (phase: number) =>
    Array.from({ length: 151 }, (_, i) => {
      const y = (i / 150) * height;
      const x = center + amplitude * Math.sin((y / height) * turns * 2 * Math.PI + phase);
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join("");
  const rungs = Array.from({ length: 36 }, (_, i) => {
    const y = ((i + 0.5) / 36) * height;
    const s = Math.sin((y / height) * turns * 2 * Math.PI);
    const depth = Math.cos((y / height) * turns * 2 * Math.PI);
    return { y, x1: center + amplitude * s, x2: center - amplitude * s, depth };
  });

  return (
    <svg viewBox={`0 0 400 ${height}`} className={className} fill="none" aria-hidden preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={gradA} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#b8a4ff" />
          <stop offset="1" stopColor="#7c5cff" />
        </linearGradient>
        <linearGradient id={gradB} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dcf34c" />
          <stop offset="1" stopColor="#b8a4ff" />
        </linearGradient>
      </defs>
      {rungs.map(({ y, x1, x2, depth }) => (
        <g key={y}>
          <line x1={x1} y1={y} x2={x2} y2={y} stroke="#ffffff" strokeOpacity={0.12} strokeWidth="2" />
          <circle cx={x1} cy={y} r={4 + 2 * depth} fill={`url(#${gradA})`} />
          <circle cx={x2} cy={y} r={4 - 2 * depth} fill={`url(#${gradB})`} />
        </g>
      ))}
      <path d={wave(0)} stroke={`url(#${gradA})`} strokeWidth="5" strokeLinecap="round" />
      <path d={wave(Math.PI)} stroke={`url(#${gradB})`} strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}
