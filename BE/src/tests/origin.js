// Genetik Bağlam cevaplarından GEÇİCİ, KABA bir "özellik uyumu" yüzdesi çıkarır (bölge grupları).
//
// Bu bir köken tahmini veya ölçülmüş olasılık DEĞİLDİR: model ve gerçek veri yoktur. Her özelliğin nüfuslar arasındaki
// bilinen sıklık farkı küçük bir puana çevrilir (+2: o grupta belirgin daha sık, -2: belirgin daha seyrek, 0: ayırt
// edici değil), puanlar softmax ile yüzdeye normalize edilir. Az ipucu varsa pay "Unassigned"a gider.
// Uzun vadede yerini gerçek bir model alacak (Faz 4); arayüz ve çıktı biçimi korunabilir.
const { TESTS, optionLabel } = require("./definitions");

// Sıra, SIGNALS dizileriyle aynı olmalı.
const REGIONS = [
  { id: "eur", label: "European" },
  { id: "wana", label: "Western Asian & North African" },
  { id: "ssa", label: "Sub-Saharan African" },
  { id: "csasia", label: "Central and South Asian" },
  { id: "easia", label: "East Asian" },
  { id: "amer", label: "Indigenous American" },
  { id: "mela", label: "Melanesian" },
];

// Puan sırası REGIONS ile aynı: [eur, wana, ssa, csasia, easia, amer, mela]. Listede olmayan cevap = ayırt edici değil.
const SIGNALS = {
  earwax: { dry: [-1, -1, -2, 0, 2, 1, -1], wet: [0, 0, 0, 0, -1, 0, 0] },
  bodyOdor: { none: [-1, -1, -2, -1, 2, 0, -2], strong: [0, 0, 0, 0, -1, 0, 0] },
  alcoholFlush: { yes: [-1, -1, -1, 1, 2, -1, -1] },
  lactose: { tolerant: [2, 1, 0, 1, -2, -2, -2], intolerant: [-2, 0, 1, 0, 1, 1, 1] },
  freckles: { many: [2, 0, -2, -1, -1, -2, -2] },
  sunReaction: {
    burn: [2, 0, -2, -2, -1, -2, -2],
    burnTan: [1, 1, -1, 0, 0, -1, -1],
    tan: [-1, 1, 0, 1, 1, 1, 0],
    never: [-2, -1, 2, 1, 0, 1, 2],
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
      return names.length ? `${names.join(", ")} gruplarında ${text}` : null;
    })
    .filter(Boolean)
    .join("; ");
}

const TEMPERATURE = 0.35; // softmax keskinliği: büyüdükçe sonuç daha uçlaşır
const level = (percent) => (percent >= 30 ? "high" : percent >= 12 ? "medium" : "low");

// Yüzdeleri tam sayıya yuvarlar ve toplamı tam 100 yapar (en büyük kalan yöntemi).
function roundTo100(values) {
  const floors = values.map(Math.floor);
  let left = 100 - floors.reduce((a, b) => a + b, 0);
  values
    .map((v, i) => [v - Math.floor(v), i])
    .sort((a, b) => b[0] - a[0])
    .forEach(([, i]) => {
      if (left-- > 0) floors[i] += 1;
    });
  return floors;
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

  let groups;
  if (enough) {
    const exps = totals.map((t) => Math.exp(TEMPERATURE * t));
    const sum = exps.reduce((a, b) => a + b, 0);
    // Az ipucu → belirsizlik payı "Unassigned"da toplanır.
    const unassigned = Math.min(0.55, Math.max(0.15, 0.55 - 0.07 * traits.length));
    const shares = [...exps.map((e) => (e / sum) * (1 - unassigned) * 100), unassigned * 100];
    const percents = roundTo100(shares);
    groups = [
      ...REGIONS.map((region, i) => ({ ...region, percent: percents[i], level: level(percents[i]) })),
      { id: "trace", label: "Trace Ancestry", percent: null, level: "unknown" },
      { id: "unassigned", label: "Unassigned", percent: percents[REGIONS.length], level: "unknown" },
    ];
  } else {
    groups = [...REGIONS, { id: "trace", label: "Trace Ancestry" }, { id: "unassigned", label: "Unassigned" }].map(
      (region) => ({ ...region, percent: null, level: "unknown" }),
    );
  }

  return {
    enough,
    signalCount: traits.length,
    needed: MIN_SIGNALS,
    regions: groups,
    traits,
    neutral,
    note:
      "Bu yüzdeler geçici bir göstergedir: gerçek bir model veya genetik analiz değil, yalnızca birkaç kalıtsal özelliğin nüfuslar arasındaki kaba sıklık farklarına dayanır. Kökeninizi belirlemez; özellikler her bölgede görülür ve karışık kökenli kişilerde yanıltıcı olur. Trace Ancestry bu yöntemle hesaplanamaz. Kesin bilgi için yalnızca bir genetik analiz laboratuvarı anlamlı sonuç verebilir.",
  };
}

module.exports = { originInsights, REGIONS };
