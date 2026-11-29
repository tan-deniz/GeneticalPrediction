// Üç testin sonuçlarından "bulgular özeti" ve "tavsiyeler" üretir. Saklanmaz, okunurken hesaplanır.
// Hiçbiri tıbbi teşhis veya tedavi önerisi değildir.
const { dailyInsights, geneticInsights, healthInsights } = require("./insights");
const { originInsights } = require("./origin");

const TITLES = {
  daily: "Günlük Yaşantı",
  genetic: "Genetik Bağlam",
  health: "Sağlık Kapsam",
};

function average(values) {
  const list = values.filter((v) => typeof v === "number");
  return list.length ? Math.round((list.reduce((s, v) => s + v, 0) / list.length) * 10) / 10 : null;
}

const fmt = (n) => String(n).replace(".", ",");

// dailyEntries: son günlerin kayıtları, yeniden eskiye. genetic/health: cevap nesnesi veya null.
function buildResults({ dailyEntries, genetic, health }) {
  const findings = [];
  const recommendations = [];
  const missing = [];
  let origin = null;

  // ------------------------------------------------------------------ Günlük
  if (dailyEntries.length) {
    const sleep = average(dailyEntries.map((e) => e.answers.sleepHours));
    const mood = average(dailyEntries.map((e) => e.answers.mood));
    const energy = average(dailyEntries.map((e) => e.answers.energy));
    const stress = average(dailyEntries.map((e) => e.answers.stress));
    const stats = [
      sleep !== null && `ortalama uyku ${fmt(sleep)} saat`,
      mood !== null && `ruh hali ${fmt(mood)}/5`,
      energy !== null && `enerji ${fmt(energy)}/5`,
      stress !== null && `stres ${fmt(stress)}/5`,
    ].filter(Boolean);
    const latest = dailyInsights(dailyEntries[0].answers);
    findings.push({
      test: "daily",
      title: TITLES.daily,
      text: `Son 7 günde ${dailyEntries.length} kayıt var${stats.length ? `: ${stats.join(", ")}` : ""}. ${latest.summary}`,
    });
    for (const tip of latest.tips) recommendations.push({ test: "daily", tone: tip.tone, text: tip.text });
  } else {
    missing.push("daily");
  }

  // ------------------------------------------------------------------ Genetik
  if (genetic && Object.keys(genetic).length) {
    const { items } = geneticInsights(genetic);
    origin = originInsights(genetic);
    const meaningful = items.filter((i) => i.evidence === "strong" || i.evidence === "moderate").length;
    findings.push({
      test: "genetic",
      title: TITLES.genetic,
      text: `${items.length} özellik değerlendirildi; ${meaningful} tanesinin bilimsel bağlamı güçlü veya orta düzeyde, ${items.length - meaningful} tanesi köken için ayırt edici değil. Bu bir köken tahmini değildir.`,
    });
    const flush = items.find((i) => i.id === "alcoholFlush" && genetic.alcoholFlush === "yes");
    if (flush) {
      recommendations.push({ test: "genetic", tone: "tip", text: "Alkolde yüzünüzün kızarması bazı sağlık risklerinin arttığına işaret edebilir; alkol kullanıyorsanız bir hekime danışın." });
    }
    if (genetic.sunReaction === "burn") {
      recommendations.push({ test: "genetic", tone: "tip", text: "Güneşte kolay yandığınız için yüksek faktörlü güneş kremi, şapka ve öğle güneşinden kaçınma sizin için özellikle önemli." });
    }
  } else {
    missing.push("genetic");
  }

  // ------------------------------------------------------------------ Sağlık
  if (health && Object.keys(health).length) {
    const { summary, notes } = healthInsights(health);
    const parts = [
      summary.chronicCount !== null && `${summary.chronicCount} kronik hastalık`,
      health.allergies !== undefined && `${(health.allergies ?? []).filter((v) => v !== "none").length} alerji türü`,
      summary.medicationCount !== null && `${summary.medicationCount} düzenli ilaç`,
      summary.surgeryCount !== null && `${summary.surgeryCount} ameliyat`,
    ].filter(Boolean);
    findings.push({
      test: "health",
      title: TITLES.health,
      text: `${parts.length ? `Bildirdikleriniz: ${parts.join(", ")}. ` : ""}${notes.length ? `${notes.length} konuda dikkat notu var.` : "Dikkat gerektiren bir not çıkmadı."}`,
    });
    for (const note of notes) recommendations.push({ test: "health", tone: "tip", text: note.text });
  } else {
    missing.push("health");
  }

  return { findings, recommendations, missing, origin };
}

module.exports = { buildResults, TITLES };
