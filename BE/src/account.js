const { z } = require("zod");
const prisma = require("./db");

const MIN_AGE = 18;
const MAX_AGE = 120;
const SEXES = ["female", "male", "other"];

// "0532 123 45 67", "+90 532...", "532..." → "+905321234567"; diğer ülkeler + ile yazılmalı.
function normalizePhone(raw) {
  const compact = raw.replace(/[\s().-]/g, "");
  if (/^\+[1-9]\d{7,14}$/.test(compact)) {
    return compact.startsWith("+90") && compact.length !== 13 ? null : compact;
  }
  if (/^0?5\d{9}$/.test(compact)) return "+90" + compact.replace(/^0/, "");
  return null;
}

function ageOn(birthDate, today) {
  const [y, m, d] = birthDate.split("-").map(Number);
  const age = today.getUTCFullYear() - y;
  const beforeBirthday = today.getUTCMonth() + 1 < m || (today.getUTCMonth() + 1 === m && today.getUTCDate() < d);
  return beforeBirthday ? age - 1 : age;
}

const text = (label, max) =>
  z.string(`${label} girin.`).trim().min(2, `${label} en az 2 karakter olmalı.`).max(max, `${label} çok uzun.`);

const accountDetailsSchema = z
  .object({
    fullName: text("Ad soyad", 100),
    birthDate: z.iso
      .date("Doğum tarihini girin.")
      .refine((value) => {
        const age = ageOn(value, new Date());
        return age >= MIN_AGE && age <= MAX_AGE;
      }, `Uygulamayı kullanmak için en az ${MIN_AGE} yaşında olmalısınız.`),
    sex: z.enum(SEXES, "Biyolojik cinsiyeti seçin."),
    country: text("Ülke", 60),
    city: text("İl / şehir", 60),
    phone: z
      .string("Telefon numarası girin.")
      .transform((value, ctx) => {
        const phone = normalizePhone(value);
        if (!phone) {
          ctx.addIssue({ code: "custom", message: "Geçerli bir telefon numarası girin (ör. 0532 123 45 67)." });
          return z.NEVER;
        }
        return phone;
      }),
  })
  .strict();

async function isOnboarded(userId) {
  return (await prisma.accountDetails.count({ where: { userId } })) > 0;
}

// Kişisel bilgilerini tamamlamamış kullanıcı profil/tahmin uçlarını kullanamaz.
async function requireOnboarded(req, res, next) {
  if (await isOnboarded(req.user.id)) return next();
  res.status(403).json({ error: "Önce hesap bilgilerinizi tamamlamanız gerekiyor." });
}

module.exports = { accountDetailsSchema, isOnboarded, requireOnboarded, normalizePhone, ageOn };
