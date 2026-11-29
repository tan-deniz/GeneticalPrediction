// Genetik Bağlam cevaplarından BÖLGE DÜZEYİNDE, KABA bir "özellik uyumu" çıkarır.
//
// Bu bir köken tahmini veya olasılık değildir; yüzde üretilmez. Her özelliğin nüfuslar arasındaki bilinen
// sıklık farkı küçük bir puana çevrilir (+2: o bölgede belirgin daha sık, -2: belirgin daha seyrek, 0: ayırt
// edici değil). Puanlar yayımlanmış sıklık örüntülerinin kabaca sıralamasıdır, ölçülmüş olasılık değildir.
// Ülke düzeyine inilemez: bu özellikler bölgeler içinde de çok değişir ve karışık kökenli kişilerde yanıltır.
const { TESTS, optionLabel } = require("./definitions");

const REGIONS = [
  { id: "eur", label: "Kuzey, Batı ve Doğu Avrupa" },
  { id: "med", label: "Akdeniz, Anadolu ve Orta Doğu" },
  { id: "ssa", label: "Sahra Altı Afrika" },
  { id: "sasia", label: "Güney ve Orta Asya" },
  { id: "easia", label: "Doğu ve Güneydoğu Asya" },
];

// Puan sırası REGIONS ile aynı: [eur, med, ssa, sasia, easia]. Listede olmayan cevap = ayırt edici değil.
const SIGNALS = {
  earwax: { dry: [-1, -1, -2, 0, 2], wet: [0, 0, 0, 0, -1] },
  bodyOdor: { none: [-1, -1, -2, -1, 2], strong: [0, 0, 0, 0, -1] },
  alcoholFlush: { yes: [-1, -1, -1, 1, 2] },
  lactose: { tolerant: [2, 1, 0, 1, -2], intolerant: [-2, 0, 1, 0, 1] },
  freckles: { many: [2, 0, -2, -1, -1] },
  sunReaction: {
    burn: [2, 0, -2, -2, -1],
    burnTan: [1, 1, -1, 0, 0],
    tan: [-1, 1, 0, 1, 1],
    never: [-2, -1, 2, 1, 0],
  },
};

const MIN_SIGNALS = 3; // bundan az ipucuyla bölge yorumu yapılmaz

const POINT_TEXT = {
  strongPlus: "belirgin biçimde daha sık görülür",
  plus: "biraz daha sık görülür",
  minus: "biraz daha seyrek görülür",
  strongMinus: "belirgin biçimde daha seyrek görülür",
};

function pointsText(weights) {
  const groups = [
    [2, POINT_TEXT.strongPlus],
    [1, POINT_TEXT.plus],
    [-1, POINT_TEXT.minus],
    [-2, POINT_TEXT.strongMinus],
  ];
  return groups
    .map(([w, text]) => {
      const names = REGIONS.filter((_, i) => weights[i] === w).map((r) => r.label);
      return names.length ? `${names.join(", ")} bölgelerinde ${text}` : null;
    })
    .filter(Boolean)
    .join("; ");
}

function level(score) {
  if (score >= 3) return "high";
  if (score >= 1) return "medium";
  return "low";
}

function originInsights(answers) {
  const traits = [];
  const neutral = [];
  const totals = REGIONS.map(() => 0);

  for (const q of TESTS.genetic.questions) {
    const value = answers[q.id];
    if (value === undefined) continue;
    const weights = SIGNALS[q.id]?.[value];
    if (!weights || weights.every((w) => w === 0)) {
      neutral.push(q.label);
      continue;
    }
    weights.forEach((w, i) => (totals[i] += w));
    traits.push({ id: q.id, title: q.label, answer: optionLabel("genetic", q.id, value), text: pointsText(weights) });
  }

  const enough = traits.length >= MIN_SIGNALS;
  return {
    enough,
    signalCount: traits.length,
    needed: MIN_SIGNALS,
    regions: REGIONS.map((region, i) => ({
      ...region,
      level: enough ? level(totals[i]) : "unknown",
    })),
    traits,
    neutral,
    note:
      "Bu, kaba ve bölge düzeyinde bir özellik uyumudur; yüzde veya olasılık değildir ve kökeninizi belirlemez. Özellikler her bölgede görülür, karışık kökenli kişilerde yanıltıcı olur. Kesin bilgi için yalnızca bir genetik analiz laboratuvarı anlamlı sonuç verebilir.",
  };
}

module.exports = { originInsights, REGIONS };
