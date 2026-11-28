// Üç testin soruları tek yerde tanımlanır. FE bu tanımı API'den (GET /api/tests/definitions)
// okuyup formu çizer; doğrulama şeması (schema.js) ve içgörüler (insights.js) da buradan türer.
//
// Soru tipleri: single (tek seçim), multi (çoklu seçim), number, scale (1-5), list (tekrarlanan satırlar).
// Tüm sorular isteğe bağlıdır: bilinmeyen soru boş bırakılır ve "yanıtlandı" sayılmaz.

const opt = (value, label, extra = {}) => ({ value, label, ...extra });
const yesNo = [opt("yes", "Evet"), opt("no", "Hayır")];

const daily = {
  title: "Günlük Yaşantı Testi",
  description:
    "Bugünün nasıl geçtiğini anlamak için kısa sorular. Cevaplarınıza göre size özel öneriler sunulur. Her gün çözebilirsiniz.",
  questions: [
    { id: "mood", type: "scale", label: "Bugün genel ruh haliniz nasıldı?", lowLabel: "Çok kötü", highLabel: "Çok iyi" },
    { id: "energy", type: "scale", label: "Gün boyunca enerji düzeyiniz nasıldı?", lowLabel: "Çok düşük", highLabel: "Çok yüksek" },
    { id: "stress", type: "scale", label: "Bugün ne kadar stres hissettiniz?", lowLabel: "Hiç", highLabel: "Çok fazla" },
    { id: "sleepHours", type: "number", label: "Dün gece kaç saat uyudunuz?", min: 0, max: 24, step: 0.5, unit: "saat" },
    { id: "sleepQuality", type: "scale", label: "Uyku kaliteniz nasıldı?", lowLabel: "Çok kötü", highLabel: "Çok iyi" },
    { id: "water", type: "number", label: "Bugün kaç bardak su içtiniz?", hint: "1 bardak yaklaşık 200 ml", min: 0, max: 30, unit: "bardak" },
    {
      id: "activity",
      type: "single",
      label: "Bugün ne kadar hareketli geçti?",
      options: [
        opt("none", "Neredeyse hiç hareket etmedim"),
        opt("light", "Hafif (yürüyüş, ev işleri)"),
        opt("moderate", "Orta (en az 30 dk tempolu yürüyüş gibi)"),
        opt("intense", "Yoğun (spor, koşu, ağır egzersiz)"),
      ],
    },
    {
      id: "meals",
      type: "single",
      label: "Öğünleriniz nasıldı?",
      options: [opt("regular", "Düzenliydi"), opt("skipped", "Öğün atladım"), opt("irregular", "Düzensizdi / çok atıştırdım")],
    },
    { id: "caffeine", type: "number", label: "Kaç fincan/bardak kafeinli içecek (kahve, çay, enerji içeceği) içtiniz?", min: 0, max: 30, unit: "adet" },
    { id: "screenHours", type: "number", label: "İş/okul dışında ekran başında kaç saat geçirdiniz?", min: 0, max: 24, step: 0.5, unit: "saat" },
    {
      id: "outdoors",
      type: "single",
      label: "Gün içinde açık havada vakit geçirdiniz mi?",
      options: [opt("long", "Evet, 30 dakikadan fazla"), opt("short", "Kısa süre"), opt("no", "Hayır")],
    },
    {
      id: "social",
      type: "single",
      label: "Sosyal olarak nasıl geçti?",
      options: [opt("good", "Sevdiklerimle vakit geçirdim"), opt("little", "Az görüştüm"), opt("alone", "Çoğunlukla yalnızdım")],
    },
  ],
};

const genetic = {
  title: "Genetik Bağlam Testi",
  description:
    "Kalıtsal özelliklerinizi sorar ve her birinin bilimsel olarak ne anlama geldiğini açıklar. Bu test etnik köken belirlemez; her özellik tek başına zayıf bir ipucudur.",
  questions: [
    {
      id: "earwax",
      type: "single",
      label: "Kulak kiriniz nasıl?",
      options: [opt("wet", "Islak, yapışkan, bal rengi/koyu"), opt("dry", "Kuru, pul pul, gri-açık renk")],
    },
    {
      id: "bodyOdor",
      type: "single",
      label: "Koltuk altı ter kokunuz ne kadar belirgin?",
      options: [opt("strong", "Belirgin"), opt("mild", "Hafif"), opt("none", "Neredeyse hiç koku olmaz")],
    },
    {
      id: "alcoholFlush",
      type: "single",
      label: "Az miktar alkolde yüzünüz veya boynunuz kızarır mı?",
      hint: "Alkol kullanmıyorsanız boş bırakın.",
      options: yesNo,
    },
    {
      id: "lactose",
      type: "single",
      label: "Süt ve süt ürünleri tüketince nasıl hissedersiniz?",
      options: [opt("tolerant", "Rahatça tüketirim"), opt("intolerant", "Şişkinlik, gaz, rahatsızlık yaşarım")],
    },
    {
      id: "cilantro",
      type: "single",
      label: "Taze kişniş nasıl tat verir?",
      options: [opt("soapy", "Sabunumsu / kötü"), opt("fine", "Normal veya hoş")],
    },
    {
      id: "bitter",
      type: "single",
      label: "Brokoli, lahana ve bitter çikolata size ne kadar acı gelir?",
      options: [opt("very", "Çok acı"), opt("mild", "Hafif acı"), opt("none", "Acı hissetmem")],
    },
    {
      id: "sweetSalty",
      type: "single",
      label: "Tatlıya mı tuzluya mı daha düşkünsünüz?",
      options: [opt("sweet", "Tatlı"), opt("salty", "Tuzlu"), opt("both", "İkisi de"), opt("neither", "İkisi de değil")],
    },
    { id: "earHair", type: "single", label: "Kulaklarınızda belirgin kıllanma var mı?", options: yesNo },
    {
      id: "freckles",
      type: "single",
      label: "Yüzünüzde veya kollarınızda çil var mı?",
      options: [opt("many", "Çok"), opt("few", "Az"), opt("none", "Hiç")],
    },
    {
      id: "sunReaction",
      type: "single",
      label: "Güneşe çıkınca cildiniz nasıl tepki verir?",
      options: [
        opt("burn", "Hemen yanarım, bronzlaşmam"),
        opt("burnTan", "Önce yanar, sonra bronzlaşırım"),
        opt("tan", "Kolay bronzlaşırım, nadiren yanarım"),
        opt("never", "Neredeyse hiç yanmam"),
      ],
    },
  ],
};

const health = {
  title: "Sağlık Kapsam Testi",
  description:
    "Şimdiye kadarki sağlık geçmişinizi toplar ve özetler: kronik hastalıklar, alerjiler, ameliyatlar, ilaçlar ve antibiyotik kullanımı. Teşhis koymaz.",
  questions: [
    {
      id: "chronic",
      type: "multi",
      label: "Tanı konmuş kronik hastalığınız var mı?",
      options: [
        opt("diabetes", "Diyabet"),
        opt("hypertension", "Yüksek tansiyon"),
        opt("heart", "Kalp hastalığı"),
        opt("asthma", "Astım / KOAH"),
        opt("thyroid", "Tiroid hastalığı"),
        opt("kidney", "Böbrek hastalığı"),
        opt("celiac", "Çölyak"),
        opt("migraine", "Migren"),
        opt("mental", "Depresyon / anksiyete"),
        opt("cancer", "Kanser öyküsü"),
        opt("other", "Diğer"),
        opt("none", "Hiçbiri", { exclusive: true }),
      ],
    },
    {
      id: "allergies",
      type: "multi",
      label: "Bilinen alerjileriniz var mı?",
      options: [
        opt("drug", "İlaç"),
        opt("food", "Gıda"),
        opt("pollen", "Polen / toz"),
        opt("latex", "Lateks"),
        opt("other", "Diğer"),
        opt("none", "Hiçbiri", { exclusive: true }),
      ],
    },
    {
      id: "surgeries",
      type: "list",
      label: "Geçirdiğiniz ameliyatlar",
      maxItems: 10,
      addLabel: "Ameliyat ekle",
      itemFields: [
        { id: "name", type: "text", label: "Ameliyat (ör. apandisit)" },
        { id: "year", type: "number", label: "Yıl", min: 1920, maxIsCurrentYear: true },
      ],
    },
    { id: "hospitalizations", type: "number", label: "Son 5 yılda kaç kez hastanede yatarak tedavi gördünüz?", min: 0, max: 50, unit: "kez" },
    {
      id: "medications",
      type: "list",
      label: "Şu anda veya yakın zamanda düzenli kullandığınız ilaçlar",
      maxItems: 15,
      addLabel: "İlaç ekle",
      itemFields: [
        { id: "name", type: "text", label: "İlaç adı" },
        {
          id: "duration",
          type: "single",
          label: "Ne kadar süredir",
          options: [opt("short", "1 aydan kısa"), opt("mid", "1-6 ay"), opt("long", "6 aydan uzun / sürekli")],
        },
      ],
    },
    { id: "antibioticsYear", type: "number", label: "Son 12 ayda kaç antibiyotik kürü kullandınız?", min: 0, max: 50, unit: "kür" },
    {
      id: "antibioticsLifetime",
      type: "number",
      label: "Hayatınız boyunca yaklaşık kaç antibiyotik kürü kullandınız?",
      hint: "Tahmini bir sayı yeterli.",
      min: 0,
      max: 500,
      unit: "kür",
    },
    {
      id: "smoking",
      type: "single",
      label: "Sigara kullanımı",
      options: [opt("never", "Hiç kullanmadım"), opt("former", "Bıraktım"), opt("current", "Kullanıyorum")],
    },
    {
      id: "alcohol",
      type: "single",
      label: "Alkol kullanımı",
      options: [opt("none", "Kullanmam"), opt("occasional", "Ara sıra"), opt("regular", "Düzenli")],
    },
  ],
};

const TESTS = { daily, genetic, health };

const TEST_TYPES = { daily: "DAILY", genetic: "GENETIC_CONTEXT", health: "HEALTH_HISTORY" };

function optionLabel(testKey, questionId, value) {
  const question = TESTS[testKey].questions.find((q) => q.id === questionId);
  return question?.options?.find((o) => o.value === value)?.label ?? String(value);
}

module.exports = { TESTS, TEST_TYPES, optionLabel };
