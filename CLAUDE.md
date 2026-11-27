# GeneticalPrediction – Proje Notları

Kullanıcıyla Türkçe konuş.

## Amaç
Kullanıcının girdiği bilgilere (kendi ve ebeveyn özellikleri, aile geçmişi, beyan edilen köken) göre
genetik **özellik** (göz rengi, kan grubu vb.) ve **yatkınlık** sonuçları üreten bir web/mobil uygulama.
Tahminler ileride bir ML modeliyle yapılacak. Kullanıcı hesapları ve kayıtlı sonuçlar PostgreSQL'de tutulacak.

## Mevcut durum (Faz 1 ve 2 tamamlandı)
- `docker-compose.yml`: postgres:16 (yalnızca 127.0.0.1), `migrate` (tek seferlik `prisma migrate deploy`), backend (4000), frontend (3000).
  Ayarlar kökteki `.env` dosyasından gelir (örnek: `.env.example`). Çalıştırma: `docker compose up -d --build`.
- `BE/`: Express 5, CommonJS, Prisma 7 (`prisma.config.ts`, `@prisma/adapter-pg`).
  `src/app.js` uygulama, `src/routes/auth.js` auth uçları, `src/session.js` JWT cookie + `requireAuth`,
  `src/consent.js` rıza sürümleri + `requireExplicitConsent`, `src/config.js` env, `src/db.js` Prisma istemcisi, `src/crypto.js` AES-256-GCM JSON şifreleme.
  Komutlar: `npm run dev`, `npm test`, `npm run db:migrate` (yeni migration), `npm run db:generate`.
  Prisma'nın npm `latest` etiketi 8.0 RC'yi gösteriyordu; bilerek kararlı 7.10.1'e sabitlendi.
- `FE/`: Next.js App Router + TypeScript + Tailwind v4 (ayar CSS'te, config dosyası yok), ESLint flat config.
  Sayfalar: `/`, `/login`, `/register`, `/account` (korumalı), `/privacy`, `/consent` (metinler taslak). Komutlar: `npm run dev|build|lint|typecheck`.
  `FE/AGENTS.md`'ye uy: Next.js sürümü yeni, kod yazmadan önce `node_modules/next/dist/docs/` içindeki rehberi oku.

## Mimari kararlar
- Tarayıcı yalnızca FE ile konuşur; Next `/api/*` isteklerini BE'ye iletir (rewrite, `API_URL` build sırasında okunur).
- Korumalı sayfalar `lib/session.ts` içindeki `requireUser()`'ı layout'ta değil **sayfanın kendisinde** çağırır.
- Açık rıza üyelik şartı değildir; genetik/sağlık verisi alan BE uçları `requireAuth` + `requireExplicitConsent` kullanmalı.
  Metin değişince `BE/src/consent.js` ve `FE/lib/legal.ts` sürümleri birlikte artırılır.
- Yazma isteklerinde Origin, `CORS_ORIGINS` listesinde olmalı (telefondan/LAN'dan test için o adresi ekle).
- BE testleri: `npm test`; auth testleri için `TEST_DATABASE_URL` (yerelde `geneticalprediction_test` DB'si) gerekir.
- ORM: **Prisma** (BE).
- Auth: bcrypt (`bcryptjs`) ile şifre hash'i + httpOnly cookie içinde JWT.
- Tahmin, tek bir arayüzün arkasında: `predict(input) → results`.
  Şimdilik BE içinde kural tabanlı/mock hesaplayıcı (ör. Mendel ile kan grubu / göz rengi olasılığı),
  sonra ayrı Python + FastAPI ML servisi. FE ve DB bu değişimden etkilenmemeli.
- Tablolar (`BE/prisma/schema.prisma`): `User`, `Consent`, `Prediction`, `PredictionResult`.
  Tahmin girdisi ve sonuç içeriği (değer, olasılık, açıklama) DB'de **şifreli** (`Bytes`) tutulur; kullanıcı silinince hepsi cascade silinir.
  - Kökeni kullanıcı **kendisi beyan eder** (ör. Akdeniz, Karadeniz, Kafkasya, Orta Doğu, Kuzey Avrupa, Batı Afrika...).

## Fazlar
1. Temel düzeltmeler + Prisma + şema + migration ✅
2. Kimlik doğrulama (kayıt/giriş, korumalı sayfalar) ✅
3. Kullanıcı arayüzü / normal sistem: profil, adım adım form, sonuç ve geçmiş sayfaları  ← **sıradaki adım**
4. Tahmin / ML servisi (sonraya bırakıldı)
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
