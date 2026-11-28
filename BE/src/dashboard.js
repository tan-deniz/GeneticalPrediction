// Profil doluluğu: girilen bilgilerin ve tamamlanan testlerin kapsamı. Yüzde, sonuçların ne kadar
// sağlam olabileceğinin göstergesidir (daha çok veri = daha güvenilir yorum).
//
// Ağırlıklar toplamı 100:
//   kişisel bilgiler 15 (kayıt sonrası zorunlu) + genetik 30 + sağlık 30 + günlük 25
// Günlük testte kapsam, son 7 günün kaçında test çözüldüğüdür (tek günlük kayıt güvenilir bir örüntü vermez).
const WEIGHTS = { details: 15, genetic: 30, health: 30, daily: 25 };
const DAILY_WINDOW = 7;

function level(percent) {
  if (percent >= 70) return "strong";
  if (percent >= 35) return "growing";
  return "starting";
}

function computeCompletion({ genetic, health, daysLast7 }) {
  const ratio = (done, total) => (total ? Math.min(done / total, 1) : 0);
  const parts = [
    { id: "details", label: "Kişisel bilgiler", ratio: 1, detail: "Tamamlandı", href: "/account/details" },
    { id: "genetic", label: "Genetik Bağlam Testi", ratio: ratio(genetic.answered, genetic.total), detail: `${genetic.answered}/${genetic.total} soru`, href: "/tests/genetic" },
    { id: "health", label: "Sağlık Kapsam Testi", ratio: ratio(health.answered, health.total), detail: `${health.answered}/${health.total} soru`, href: "/tests/health" },
    { id: "daily", label: "Günlük Yaşantı Testi", ratio: ratio(daysLast7, DAILY_WINDOW), detail: `Son ${DAILY_WINDOW} günde ${Math.min(daysLast7, DAILY_WINDOW)} gün`, href: "/tests/daily" },
  ].map((part) => ({
    ...part,
    weight: WEIGHTS[part.id],
    earned: WEIGHTS[part.id] * part.ratio,
    percent: Math.round(part.ratio * 100),
  }));

  const percent = Math.round(parts.reduce((sum, part) => sum + part.earned, 0));
  // Sıradaki adım: en çok puan kazandıracak eksik bölüm.
  const missing = parts.filter((part) => part.weight - part.earned > 1e-9);
  const next = missing.sort((a, b) => b.weight - b.earned - (a.weight - a.earned))[0] ?? null;

  return {
    percent,
    level: level(percent),
    parts: parts.map(({ id, label, weight, percent: partPercent, detail, href }) => ({
      id,
      label,
      weight,
      percent: partPercent,
      detail,
      href,
    })),
    next: next && { id: next.id, label: next.label, href: next.href },
  };
}

module.exports = { computeCompletion, DAILY_WINDOW };
