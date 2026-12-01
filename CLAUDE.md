# GeneticalPrediction – Proje Notları

Kullanıcıyla Türkçe konuş.

## Amaç
Kullanıcının girdiği bilgilere (kendi ve ebeveyn özellikleri, aile geçmişi, beyan edilen köken) göre
genetik **özellik** (göz rengi, kan grubu vb.) ve **yatkınlık** sonuçları üreten bir web/mobil uygulama.
Tahminler ileride bir ML modeliyle yapılacak. Kullanıcı hesapları ve kayıtlı sonuçlar PostgreSQL'de tutulacak.

## Mevcut durum (Faz 1-3 tamamlandı)
- `docker-compose.yml`: postgres:16 (yalnızca 127.0.0.1), `migrate` (tek seferlik `prisma migrate deploy`), backend (4000), frontend (3000).
  Ayarlar kökteki `.env` dosyasından gelir (örnek: `.env.example`). Çalıştırma: `docker compose up -d --build`.
- `BE/`: Express 5, CommonJS, Prisma 7 (`prisma.config.ts`, `@prisma/adapter-pg`).
  `src/app.js` uygulama, `src/routes/auth.js` auth uçları, `src/session.js` JWT cookie + `requireAuth`,
  `src/routes/data.js` profil + tahmin uçları, `src/prediction/` (`schema.js` girdi şeması, `index.js` predict arayüzü,
  `rules.js` kural tabanlı hesaplayıcı), `src/account.js` kişisel bilgi şeması + `requireOnboarded`, `src/consent.js` rıza sürümleri + `requireExplicitConsent`, `src/config.js` env, `src/db.js` Prisma istemcisi, `src/crypto.js` AES-256-GCM JSON şifreleme.
  Komutlar: `npm run dev`, `npm test`, `npm run db:migrate` (yeni migration + generate), `npm run db:generate`.
  Prisma'nın npm `latest` etiketi 8.0 RC'yi gösteriyordu; bilerek kararlı 7.10.1'e sabitlendi.
- `FE/`: Next.js App Router + TypeScript + Tailwind v4 (ayar CSS'te, config dosyası yok), ESLint flat config.
  Sayfalar: `/` (kapak; giriş yapmışsa `/dashboard`'a yönlendirir), `/dashboard` (ana sayfa: selamlama, profil doluluğu, bulgular özeti, 3 test), `/tests` (liste), `/results` (bulgular özeti), `/recommendations` (tavsiyeler), `/sources` (kaynakça), `/tests/[type]` (daily | genetic | health), `/login`, `/register`, `/account`, `/account/details` (ilk girişte zorunlu), `/settings` (çıkış, rıza, veri sıfırlama, hesap silme), `/profile`, `/predictions` (geçmiş), `/predictions/new` (5 adımlı form),
  `/predictions/[id]` (sonuç), `/privacy`, `/consent` (metinler taslak). Seçenek anahtarları ve etiketler `lib/traits.ts`'de. Komutlar: `npm run dev|build|lint|typecheck`.
  `FE/AGENTS.md`'ye uy: Next.js sürümü yeni, kod yazmadan önce `node_modules/next/dist/docs/` içindeki rehberi oku.

## Mimari kararlar
- Ana sayfa üç test sunar (kan grubu tahmini kaldırıldı): **Günlük Yaşantı** (günde bir kayıt, Türkiye saatine göre; aynı gün
  yeniden çözülünce güncellenir), **Genetik Bağlam**, **Sağlık Kapsam**. Sorular tek yerde: `BE/src/tests/definitions.js`;
  FE formu `GET /api/tests/definitions`'dan çizer (`components/test-form.tsx`). Yeni soru eklemek yalnızca bu dosyayı (ve
  `insights.js`'teki yorumu) değiştirmeyi gerektirir. Cevaplar `TestResponse`'ta şifreli; yorumlar saklanmaz, okunurken üretilir.
- **Genetik Bağlam → bölge düzeyinde "özellik uyumu" haritası** (kullanıcı isteğiyle; önceki "köken çıkarmaz" kararı değişti):
  `BE/src/tests/origin.js` 6 özelliğin (kulak kiri, ter kokusu, alkolde kızarma, laktoz, çil, güneş tepkisi) bölge sıklık farklarını
  küçük puanlara çevirir; kullanıcı isteğiyle **geçici yüzdeler** de gösterilir (softmax; 9 grup: European, Western Asian & North African, Sub-Saharan African, Central and South Asian, East Asian, Indigenous American, Melanesian, Trace Ancestry (hesaplanamaz, "—"), Unassigned (az ipucunda büyür)); ülke düzeyi yoktur, en az 3 ipucu gerekir. Faz 4'te gerçek modelle değişecek.
  Saklanmaz, `GET /api/results` içinde `origin` olarak üretilir; FE: `components/origin-map.tsx` (d3-geo + world-atlas, sunucuda SVG),
  `lib/regions.ts` ülke→bölge eşlemesi. Puanlar ölçülmüş olasılık değil kaba sıralamadır; yayın öncesi bilimsel doğrulama ve hukuki
  görüş gerekir (etnik köken KVKK'da özel nitelikli olabilir; rıza/gizlilik metni taslak-3/4'e güncellendi). Fotoğraftan köken çıkarımı yine yasak.
- Profil doluluğu (`BE/src/dashboard.js`): kişisel bilgiler 15 + genetik 30 + sağlık 30 + günlük 25 (son 7 günün kaçında çözüldü).
- Eski tahmin altyapısı (`BE/src/prediction/`, `/api/predictions*`, Mendel kan grubu) arayüzsüz olarak duruyor; Faz 4 için
  `predict()` arayüzü olarak korunuyor. FE'de tahmin sayfaları kaldırıldı.
- Sayfalar iki route grubunda: `app/(public)` (kapak, giriş, kayıt: tam ekran, üst çubuksuz) ve `app/(app)` (üst çubuk + içerik
  sütunu; diğer tüm sayfalar ve yasal metinler). Yeni giriş sonrası sayfa `(app)` altına eklenir.
- Kapak/giriş/kayıt tasarımı mobil öncelikli: koyu zemin, limon vurgu, lavanta form bandı, hap düğmeler (`components/auth-ui.tsx`,
  renkler `globals.css` `@theme`'de: ink, lime, lavender). Masaüstünde aynı yapı ortalanmış kart + yan sarmal çizimi olarak gösterilir.
  Logo ve çizimler `components/brand.tsx`'te (özgün; referans tasarımdaki FitBody logosu/fotoğrafı kullanılmadı).
  İç sayfalar da aynı dilde: `components/ui.tsx` (`Card`, `Band` = kartın kenarına taşan lavanta form bandı, `Field`, düğme sınıfları).
  Form alanları her zaman `Band` içinde (koyu etiket, beyaz alan); hata mesajı bandın dışına konur. Yeni sayfada slate/cyan renk kullanma.
- Yazı tipi Poppins (`next/font/google`, latin-ext Türkçe için şart). DnaArt gradyan kimlikleri `useId` ile benzersiz tutulur.
- Henüz yok: şifre sıfırlama (e-posta servisi gerekir), Google/Facebook ile giriş (OAuth kurulumu gerekir).
- Üst çubuk (`components/app-header.tsx`): solda yan menü (`sidebar-nav.tsx`, menü öğeleri `NAV_ITEMS`'te), sağda ayarlar ikonu.
  Giriş yapmamış / bilgilerini tamamlamamış kullanıcıda menü gösterilmez. Başlığa `backdrop-blur` ekleme:
  içindeki `fixed` menüyü başlığın boyutuna hapseder. Yeni sayfa eklerken menüye `NAV_ITEMS`'ten ekle.
- Tarayıcı yalnızca FE ile konuşur; Next `/api/*` isteklerini BE'ye iletir (rewrite, `API_URL` build sırasında okunur).
- Korumalı sayfalar `lib/session.ts` içindeki `requireUser()`'ı layout'ta değil **sayfanın kendisinde** çağırır.
- Kayıttan sonra kullanıcı ad soyad, doğum tarihi (18+), biyolojik cinsiyet, ülke/il ve telefon (zorunlu) girmeden
  ilerleyemez (FE: `requireUser()` → `/account/details`, BE: `requireOnboarded`).
  **T.C. kimlik no bilerek alınmıyor** (KVKK ölçülülük; genetik veriyle birlikte tutmak riski artırır).
- Açık rıza üyelik şartı değildir; genetik/sağlık verisi alan BE uçları `requireAuth` + `requireExplicitConsent` kullanmalı,
  FE sayfaları `requireConsentedUser()`. Rıza geri çekilince profil ve tüm tahminler silinir.
- Seçenek anahtarları (göz rengi, köken, hastalıklar...) `BE/src/prediction/schema.js` ve `FE/lib/traits.ts`'de birlikte tutulur.
- `rules-0.1` yalnızca kan grubunu (ABO + Rh, Mendel + dünya geneli alel sıklıkları) hesaplar. Göz/saç rengi ve
  yatkınlıklar için bilerek sahte sonuç üretilmez; Faz 4'te model eklenince sonuç sayfasına kart eklenir.
  Metin değişince `BE/src/consent.js` ve `FE/lib/legal.ts` sürümleri birlikte artırılır.
- Yazma isteklerinde Origin, `CORS_ORIGINS` listesinde olmalı (telefondan/LAN'dan test için o adresi ekle).
- BE testleri: `npm test`; auth testleri için `TEST_DATABASE_URL` (yerelde `geneticalprediction_test` DB'si) gerekir.
- ORM: **Prisma** (BE).
- Auth: bcrypt (`bcryptjs`) ile şifre hash'i + httpOnly cookie içinde JWT.
- Tahmin, tek bir arayüzün arkasında: `predict(input) → results`.
  Şimdilik BE içinde kural tabanlı/mock hesaplayıcı (ör. Mendel ile kan grubu / göz rengi olasılığı),
  sonra ayrı Python + FastAPI ML servisi. FE ve DB bu değişimden etkilenmemeli.
- Tablolar (`BE/prisma/schema.prisma`): `User`, `Consent`, `AccountDetails`, `Profile`, `Prediction`, `PredictionResult`.
  Kişisel bilgiler, profil, tahmin girdisi ve sonuç içeriği (değer, olasılık, açıklama) DB'de **şifreli** (`Bytes`) tutulur; kullanıcı silinince hepsi cascade silinir.
  - Kökeni kullanıcı **kendisi beyan eder** (ör. Akdeniz, Karadeniz, Kafkasya, Orta Doğu, Kuzey Avrupa, Batı Afrika...).

## Fazlar
1. Temel düzeltmeler + Prisma + şema + migration ✅
2. Kimlik doğrulama (kayıt/giriş, korumalı sayfalar) ✅
3. Kullanıcı arayüzü / normal sistem: profil, adım adım form, sonuç ve geçmiş sayfaları ✅
4. Tahmin / ML servisi  ← **sıradaki adım** (test verileri + gerçek model; köken tahmini ayrıca değerlendirilmeli)
5. Fotoğraf modülü (en sona bırakıldı)

## Fotoğraf modülü kısıtları (önemli)
- Fotoğraftan **ırk/etnik köken çıkarımı yapılmayacak**: AB Yapay Zeka Yasası md. 5(1)(g) bunu yasaklıyor
  (2 Şubat 2025'ten beri yürürlükte), bilimsel olarak da zayıf bir sinyal.
- Fotoğraf yalnızca göz/saç/ten rengi gibi gözlemlenebilir fenotipleri otomatik doldurmak için, isteğe bağlı olarak kullanılabilir.

## Gizlilik / KVKK
- Genetik, sağlık ve biyometrik veri KVKK'da özel nitelikli kişisel veri sayılıyor:
  açık rıza metni, hassas alanların şifrelenmesi, kullanıcının verisini silebilmesi en baştan tasarıma dahil edilmeli.
- Sonuç ekranlarında "tıbbi teşhis değildir" uyarısı olmalı.
- Yayına almadan önce bir hukukçuya danışılmalı.
