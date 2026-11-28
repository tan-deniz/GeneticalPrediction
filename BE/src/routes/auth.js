const express = require("express");
const bcrypt = require("bcryptjs");
const { rateLimit } = require("express-rate-limit");
const { z } = require("zod");
const prisma = require("../db");
const { startSession, endSession, requireAuth } = require("../session");
const { CONSENT_VERSIONS, hasExplicitConsent } = require("../consent");
const { validate } = require("../validate");
const { encryptJson, decryptJson } = require("../crypto");
const { accountDetailsSchema, isOnboarded } = require("../account");

const BCRYPT_COST = 12;
// Kayıtlı olmayan e-postada da aynı süre harcansın diye (hesap varlığını sızdırmamak için).
const DUMMY_HASH = bcrypt.hashSync("dummy-password", BCRYPT_COST);

const email = z.string().trim().toLowerCase().max(254).pipe(z.email("Geçerli bir e-posta girin."));

const registerSchema = z.object({
  email,
  password: z
    .string()
    .min(10, "Şifre en az 10 karakter olmalı.")
    // bcrypt 72 bayttan sonrasını yok sayar.
    .refine((value) => Buffer.byteLength(value) <= 72, "Şifre çok uzun (en fazla 72 bayt)."),
  privacyNotice: z.literal(true, "Aydınlatma metnini okuduğunuzu onaylamalısınız."),
  // KVKK: açık rıza üyeliğin ön şartı olamaz, bu yüzden isteğe bağlı.
  explicitConsent: z.boolean().default(false),
});

const loginSchema = z.object({ email, password: z.string().min(1, "Şifre girin.").max(200) });
const passwordSchema = z.object({ password: z.string().min(1, "Şifre girin.").max(200) });
const consentSchema = z.object({ granted: z.boolean() });

const TOO_MANY = { error: "Çok fazla deneme yapıldı. Lütfen daha sonra tekrar deneyin." };

function createAuthRouter() {
  const router = express.Router();

  // Next proxy'si arkasında IP güvenilir olmadığından şifre denemeleri hesap başına sınırlanır.
  const passwordLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => req.user?.email ?? req.valid.email,
    message: TOO_MANY,
  });

  // Toplam kayıt yükünü sınırlar (bcrypt pahalıdır).
  const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: TOO_MANY,
  });

  router.post("/register", validate(registerSchema), registerLimiter, async (req, res) => {
    const { email, password, explicitConsent } = req.valid;
    const types = explicitConsent ? ["PRIVACY_NOTICE", "EXPLICIT_CONSENT"] : ["PRIVACY_NOTICE"];
    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    let user;
    try {
      user = await prisma.user.create({
        data: {
          email,
          passwordHash,
          consents: { create: types.map((type) => ({ type, version: CONSENT_VERSIONS[type] })) },
        },
      });
    } catch (error) {
      if (error.code === "P2002") {
        return res.status(409).json({ error: "Bu e-posta ile kayıtlı bir hesap var." });
      }
      throw error;
    }
    startSession(res, user.id);
    res.status(201).json({ user: { id: user.id, email: user.email } });
  });

  router.post("/login", validate(loginSchema), passwordLimiter, async (req, res) => {
    const { email, password } = req.valid;
    const user = await prisma.user.findUnique({ where: { email } });
    const matches = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !matches) {
      return res.status(401).json({ error: "E-posta veya şifre hatalı." });
    }
    startSession(res, user.id);
    res.json({ user: { id: user.id, email: user.email } });
  });

  router.post("/logout", (req, res) => {
    endSession(res);
    res.status(204).end();
  });

  router.get("/me", requireAuth, async (req, res) => {
    const { id, email, createdAt } = req.user;
    const [explicitConsent, onboarded] = await Promise.all([hasExplicitConsent(id), isOnboarded(id)]);
    res.json({ user: { id, email, createdAt, explicitConsent, onboarded } });
  });

  router.get("/details", requireAuth, async (req, res) => {
    const details = await prisma.accountDetails.findUnique({ where: { userId: req.user.id } });
    res.json({ details: details ? decryptJson(details.dataEncrypted) : null });
  });

  router.put("/details", requireAuth, validate(accountDetailsSchema), async (req, res) => {
    const userId = req.user.id;
    const dataEncrypted = encryptJson(req.valid);
    await prisma.accountDetails.upsert({
      where: { userId },
      create: { userId, dataEncrypted },
      update: { dataEncrypted },
    });
    res.json({ details: req.valid });
  });

  // Açık rızayı ver / geri çek. Geçmiş kayıtlar silinmez, revokedAt ile kapatılır.
  router.put("/consent", requireAuth, validate(consentSchema), async (req, res) => {
    const userId = req.user.id;
    const type = "EXPLICIT_CONSENT";
    const { granted } = req.valid;
    const unchanged = granted && (await hasExplicitConsent(userId));
    if (!unchanged) {
      await prisma.$transaction(async (tx) => {
        await tx.consent.updateMany({
          where: { userId, type, revokedAt: null },
          data: { revokedAt: new Date() },
        });
        if (granted) {
          await tx.consent.create({ data: { userId, type, version: CONSENT_VERSIONS[type] } });
        } else {
          // Rıza geri çekilince işlenen özel nitelikli veriler de silinir.
          await tx.prediction.deleteMany({ where: { userId } });
          await tx.profile.deleteMany({ where: { userId } });
          await tx.testResponse.deleteMany({ where: { userId } });
        }
      });
    }
    res.json({ explicitConsent: granted });
  });

  router.post(
    "/delete-account",
    requireAuth,
    validate(passwordSchema),
    passwordLimiter,
    async (req, res) => {
      if (!(await bcrypt.compare(req.valid.password, req.user.passwordHash))) {
        return res.status(403).json({ error: "Şifre hatalı." });
      }
      await prisma.user.deleteMany({ where: { id: req.user.id } });
      endSession(res);
      res.status(204).end();
    },
  );

  return router;
}

module.exports = { createAuthRouter };
