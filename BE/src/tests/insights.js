// Test cevaplarından üretilen yorumlar. Cevap saklanır, yorum her okumada yeniden hesaplanır;
// böylece kurallar iyileştirildiğinde eski cevaplar da güncel yorumu alır.
// Hiçbiri tıbbi teşhis veya tedavi önerisi değildir.
const { TESTS, optionLabel } = require("./definitions");

// ---------------------------------------------------------------- Günlük Yaşantı

function dailyInsights(a) {
  const scores = [a.mood, a.energy, a.stress === undefined ? undefined : 6 - a.stress, a.sleepQuality].filter(
    (v) => v !== undefined,
  );
  const score = scores.length ? Math.round((scores.reduce((s, v) => s + v, 0) / scores.length) * 10) / 10 : null;

  let summary = "Daha fazla soruyu yanıtlarsanız günün özetini çıkarabilirim.";
  if (score !== null) {
    summary =
      score >= 4
        ? "Güçlü bir gün geçirmişsiniz."
        : score >= 3
          ? "Genel olarak dengeli bir gün geçirmişsiniz."
          : "Bugün sizi biraz zorlamış gibi görünüyor.";
  }

  // Öncelik sırası önemli: en önemli öneriler başa gelir.
  const rules = [
    [a.mood !== undefined && a.mood <= 2, "tip", "Ruh haliniz düşük görünüyor. Güvendiğiniz biriyle konuşmak veya kısa bir yürüyüşe çıkmak iyi gelebilir. Bu durum birkaç günden uzun sürüyorsa bir sağlık profesyoneline danışın."],
    [a.sleepHours !== undefined && a.sleepHours < 6, "tip", "Dün gece 6 saatten az uyudunuz. Bu akşam ekranları yatmadan bir saat önce bırakıp sabit bir saatte yatmayı deneyin."],
    [a.sleepQuality !== undefined && a.sleepQuality <= 2, "tip", "Uyku kaliteniz düşük. Akşam geç saatte kafein almamak ve yatak odasını serin ve karanlık tutmak yardımcı olabilir."],
    [a.stress !== undefined && a.stress >= 4, "tip", "Stres düzeyiniz yüksek. Birkaç dakikalık yavaş nefes egzersizi veya kısa bir ara, gerginliği azaltmaya yardımcı olur."],
    [a.water !== undefined && a.water < 6, "tip", "Bugün az su içtiniz. Yanınızda bir şişe su bulundurmak ve gün içine yaymak kolaylaştırır."],
    [a.caffeine !== undefined && a.caffeine >= 5, "tip", "Kafein tüketiminiz yüksek. Öğleden sonra azaltmak uykunuza ve enerjinizin dengesine yardımcı olabilir."],
    [a.activity === "none", "tip", "Bugün neredeyse hiç hareket etmediniz. 10-15 dakikalık bir yürüyüş bile fark yaratır."],
    [a.meals && a.meals !== "regular", "tip", "Öğünleriniz düzensizdi. Mümkünse yarın öğünlerinizi benzer saatlerde ve dengeli tutmayı deneyin."],
    [a.screenHours !== undefined && a.screenHours >= 6, "tip", "Ekran süreniz uzun. Her saat başı kısa bir mola vermek gözleriniz ve duruşunuz için iyi olur."],
    [a.outdoors === "no", "tip", "Bugün açık havada vakit geçirmediniz. Gün ışığı ruh halinize ve uykunuza iyi gelir."],
    [a.social === "alone", "tip", "Bugün çoğunlukla yalnızdınız. Sevdiğiniz biriyle kısa bir görüşme bile moral verebilir."],
    [a.sleepHours !== undefined && a.sleepHours >= 7 && a.sleepHours <= 9, "good", "Uyku süreniz ideal aralıkta. Böyle devam edin."],
    [a.water !== undefined && a.water >= 8, "good", "Su tüketiminiz çok iyi."],
    [a.activity === "moderate" || a.activity === "intense", "good", "Bugün yeterince hareket ettiniz."],
    [a.outdoors === "long", "good", "Açık havada vakit geçirmeniz harika."],
    [a.mood !== undefined && a.mood >= 4, "good", "Ruh haliniz iyi. Bugün sizi iyi hissettiren şeyi not edin."],
  ];
  const tips = rules.filter(([when]) => when).map(([, tone, text]) => ({ tone, text }));

  return { score, summary, tips: tips.slice(0, 6) };
}

// ------------------------------------------------------------- Genetik Bağlam

// Kanıt düzeyi, özelliğin köken göstergesi olarak ne kadar işe yaradığını anlatır.
// "strong": belirli bölgelerde belirgin sıklık farkı; "none": köken göstergesi değil.
const GENETIC = {
  earwax: {
    evidence: "strong",
    dry: "Kuru kulak kiri, ABCC11 genindeki bir varyanttan gelir ve Doğu Asya kökenli nüfuslarda çok yaygın, Avrupa ve Afrika kökenli nüfuslarda nadirdir. Bu varyant genellikle belirgin ter kokusunun olmamasıyla birlikte görülür.",
    wet: "Islak kulak kiri dünya genelinde en yaygın tiptir ve Doğu Asya dışındaki nüfuslarda baskındır; bu yüzden tek başına köken hakkında çok az bilgi verir.",
  },
  bodyOdor: {
    evidence: "strong",
    none: "Ter kokusunun neredeyse hiç olmaması, kuru kulak kiriyle aynı ABCC11 varyantıyla ilişkilidir ve Doğu Asya nüfuslarında daha sık görülür.",
    mild: "Hafif ter kokusu pek çok nüfusta görülür; tek başına köken hakkında bilgi vermez.",
    strong: "Belirgin ter kokusu dünya genelinde yaygındır ve köken hakkında ayırt edici değildir.",
  },
  alcoholFlush: {
    evidence: "strong",
    yes: "Az alkolde yüzün kızarması çoğunlukla ALDH2 genindeki bir varyanttan gelir ve Doğu Asya nüfuslarında yaygın, diğer bölgelerde nadirdir. Bu varyantı taşıyanlarda alkol bazı sağlık risklerini artırır; alkol kullanıyorsanız bir hekime danışmanız iyi olur.",
    no: "Alkolde kızarma olmaması dünyanın çoğunda olağandır ve köken hakkında bilgi vermez.",
  },
  lactose: {
    evidence: "moderate",
    tolerant: "Yetişkinlikte süt şekerini sindirebilmek (laktaz kalıcılığı) Kuzey ve Batı Avrupa ile bazı çoban toplumlarında yaygındır; ancak tek başına köken göstergesi sayılmaz.",
    intolerant: "Yetişkinlikte laktazın azalması dünya nüfusunun çoğunda normaldir ve Doğu Asya, birçok Afrika, Orta Doğu ve Akdeniz nüfuslarında yaygındır. Rahatsızlık sürüyorsa hekiminize danışın.",
  },
  freckles: {
    evidence: "moderate",
    many: "Çillenme, MC1R gen varyantlarıyla ilişkilidir ve Kuzey/Batı Avrupa kökenli nüfuslarda daha sıktır; ancak hemen her bölgede görülür.",
    few: "Az çillenme pek çok nüfusta görülür ve köken hakkında bilgi vermez.",
    none: "Çilin olmaması çok yaygındır ve köken hakkında bilgi vermez.",
  },
  sunReaction: {
    evidence: "moderate",
    burn: "Güneşte kolay yanan açık cilt tipi Kuzey/Batı Avrupa nüfuslarında daha sıktır, fakat köken için kesin bir işaret değildir. Güneş koruması özellikle önemlidir.",
    burnTan: "Bu cilt tepkisi Avrupa ve Orta Doğu dahil birçok nüfusta yaygındır; köken hakkında az bilgi verir.",
    tan: "Kolay bronzlaşan cilt tipi Akdeniz, Orta Doğu, Güney Asya ve daha birçok bölgede yaygındır; köken hakkında az bilgi verir.",
    never: "Güneşte hemen hiç yanmama, koyu pigmentli cilt tiplerinde daha sık görülür; ancak her bölgede bu cilt tipi bulunur.",
  },
  cilantro: {
    evidence: "weak",
    soapy: "Kişnişin sabunumsu tadı OR6A2 gen bölgesiyle ilişkilidir ve birçok nüfusta görülür; bölgeler arası fark küçüktür. Köken için ayırt edici değildir.",
    fine: "Kişnişi normal bulmak çoğunluk için olağandır ve köken hakkında bilgi vermez.",
  },
  bitter: {
    evidence: "weak",
    very: "Acı tat algısı TAS2R38 geniyle ilişkilidir; bu çeşitlilik hemen her nüfusta bulunur ve köken göstergesi değildir.",
    mild: "Acı tat algısındaki çeşitlilik hemen her nüfusta bulunur ve köken göstergesi değildir.",
    none: "Acı tat algısındaki çeşitlilik hemen her nüfusta bulunur ve köken göstergesi değildir.",
  },
  sweetSalty: {
    evidence: "none",
    _: "Tat tercihleri ağırlıklı olarak kültür, alışkanlık ve yaşla şekillenir; kalıtsal bir köken işareti değildir.",
  },
  earHair: {
    evidence: "none",
    _: "Kulakta kıllanma bazı eski çalışmalarda belirli nüfuslarla ilişkilendirilmişti ancak bu görüş desteklenmedi. Yaşla ve hormonlarla artar; köken göstergesi değildir.",
  },
};

const GENETIC_NOTE =
  "Bu sonuçlar bir köken tahmini değildir. Hiçbir özellik tek başına bir bölgeyi göstermez ve aynı özellikler dünyanın her yerinde bulunabilir. Kesin bilgi için yalnızca bir genetik analiz laboratuvarı anlamlı sonuç verebilir.";

function geneticInsights(a) {
  const items = TESTS.genetic.questions
    .filter((q) => a[q.id] !== undefined)
    .map((q) => {
      const info = GENETIC[q.id];
      return {
        id: q.id,
        title: q.label,
        answer: optionLabel("genetic", q.id, a[q.id]),
        evidence: info.evidence,
        text: info[a[q.id]] ?? info._,
      };
    });
  return { items, note: GENETIC_NOTE };
}

// -------------------------------------------------------------- Sağlık Kapsam

function healthInsights(a) {
  const labels = (id) => (a[id] ?? []).filter((v) => v !== "none").map((v) => optionLabel("health", id, v));
  const chronic = labels("chronic");
  const allergies = labels("allergies");
  const surgeries = a.surgeries ?? [];
  // Süre etiketi ilaç sorusunun alt alanından gelir.
  const durationField = TESTS.health.questions
    .find((q) => q.id === "medications")
    .itemFields.find((f) => f.id === "duration");
  const durationLabel = Object.fromEntries(durationField.options.map((o) => [o.value, o.label]));
  const medications = (a.medications ?? []).map((m) => ({
    name: m.name,
    duration: m.duration ? durationLabel[m.duration] : null,
  }));

  const summary = {
    chronicCount: a.chronic === undefined ? null : chronic.length,
    surgeryCount: a.surgeries === undefined ? null : surgeries.length,
    medicationCount: a.medications === undefined ? null : medications.length,
    hospitalizations: a.hospitalizations ?? null,
    antibioticsYear: a.antibioticsYear ?? null,
    antibioticsLifetime: a.antibioticsLifetime ?? null,
  };

  const rules = [
    [a.antibioticsYear >= 3, "Son 12 ayda 3 veya daha fazla antibiyotik kürü kullanmışsınız. Tekrarlayan enfeksiyonlarınızı hekiminizle konuşmanız iyi olur."],
    [a.antibioticsLifetime >= 30, "Hayatınız boyunca kullandığınız antibiyotik sayısı yüksek görünüyor. Antibiyotikleri yalnızca hekim önerisiyle ve kürü tamamlayarak kullanın; bu geçmişi hekiminizle paylaşın."],
    [medications.length >= 5, "5 veya daha fazla ilaç kullanıyorsunuz. İlaç etkileşimleri için listenizi hekiminize veya eczacınıza düzenli olarak gösterin."],
    [(a.allergies ?? []).includes("drug"), "İlaç alerjiniz var. Her hekim ve eczane ziyaretinde bunu mutlaka belirtin."],
    [chronic.length > 0, "Kronik hastalığınız olduğu için düzenli kontrollerinizi aksatmayın."],
    [a.smoking === "current", "Sigara kullanıyorsunuz. Bırakmak için bir hekimden destek alabilirsiniz; bu, sağlığınız için yapabileceğiniz en etkili değişikliklerden biridir."],
    [a.alcohol === "regular", "Düzenli alkol kullanımı birçok sağlık riskini artırır. Miktarı hekiminizle konuşmanız faydalı olur."],
  ];
  const notes = rules.filter(([when]) => when).map(([, text]) => ({ text }));

  return { summary, chronic, allergies, surgeries, medications, notes };
}

const INSIGHTS = { daily: dailyInsights, genetic: geneticInsights, health: healthInsights };

module.exports = { INSIGHTS, dailyInsights, geneticInsights, healthInsights };
