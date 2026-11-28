const express = require("express");
const { z } = require("zod");
const prisma = require("../db");
const { encryptJson, decryptJson } = require("../crypto");
const { requireAuth } = require("../session");
const { requireExplicitConsent } = require("../consent");
const { validate } = require("../validate");
const { requireOnboarded } = require("../account");
const { profileSchema, predictionInputSchema } = require("../prediction/schema");
const { predict } = require("../prediction");
const { registerTestRoutes } = require("./tests");

const idSchema = z.uuid();
const HISTORY_LIMIT = 100;

// Profil ve tahminler özel nitelikli veridir: oturum + tamamlanmış hesap + geçerli açık rıza ister.
function createDataRouter() {
  const router = express.Router();
  router.use(requireAuth, requireOnboarded, requireExplicitConsent);

  router.get("/profile", async (req, res) => {
    const profile = await prisma.profile.findUnique({ where: { userId: req.user.id } });
    res.json({ profile: profile ? decryptJson(profile.dataEncrypted) : null });
  });

  router.put("/profile", validate(profileSchema), async (req, res) => {
    const dataEncrypted = encryptJson(req.valid);
    await prisma.profile.upsert({
      where: { userId: req.user.id },
      create: { userId: req.user.id, dataEncrypted },
      update: { dataEncrypted },
    });
    res.json({ profile: req.valid });
  });

  router.post("/predictions", validate(predictionInputSchema), async (req, res) => {
    const input = req.valid;
    let output = null;
    try {
      output = await predict(input);
    } catch (error) {
      console.error("Prediction failed", error);
    }
    const prediction = await prisma.prediction.create({
      data: {
        userId: req.user.id,
        inputEncrypted: encryptJson(input),
        status: output ? "COMPLETED" : "FAILED",
        modelVersion: output?.modelVersion ?? "unknown",
        results: {
          create: (output?.results ?? []).map(({ category, trait, payload }) => ({
            category,
            trait,
            payloadEncrypted: encryptJson(payload),
          })),
        },
      },
    });
    res.status(201).json({ id: prediction.id, status: prediction.status });
  });

  router.get("/predictions", async (req, res) => {
    const predictions = await prisma.prediction.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: "desc" },
      take: HISTORY_LIMIT,
      select: { id: true, status: true, modelVersion: true, createdAt: true },
    });
    res.json({ predictions });
  });

  // userId koşulu: başkasının kaydı "bulunamadı" olarak döner.
  async function findOwn(req) {
    const id = idSchema.safeParse(req.params.id);
    if (!id.success) return null;
    return prisma.prediction.findFirst({
      where: { id: id.data, userId: req.user.id },
      include: { results: { orderBy: { trait: "asc" } } },
    });
  }

  router.get("/predictions/:id", async (req, res) => {
    const prediction = await findOwn(req);
    if (!prediction) return res.status(404).json({ error: "Tahmin bulunamadı." });
    res.json({
      prediction: {
        id: prediction.id,
        status: prediction.status,
        modelVersion: prediction.modelVersion,
        createdAt: prediction.createdAt,
        input: decryptJson(prediction.inputEncrypted),
        results: prediction.results.map((result) => ({
          category: result.category,
          trait: result.trait,
          ...decryptJson(result.payloadEncrypted),
        })),
      },
    });
  });

  router.delete("/predictions/:id", async (req, res) => {
    const id = idSchema.safeParse(req.params.id);
    const { count } = id.success
      ? await prisma.prediction.deleteMany({ where: { id: id.data, userId: req.user.id } })
      : { count: 0 };
    if (!count) return res.status(404).json({ error: "Tahmin bulunamadı." });
    res.status(204).end();
  });

  // Hesap ve kişisel bilgiler kalır; profil ve tüm tahminler silinir.
  router.delete("/data", async (req, res) => {
    const userId = req.user.id;
    await prisma.$transaction([
      prisma.prediction.deleteMany({ where: { userId } }),
      prisma.profile.deleteMany({ where: { userId } }),
      prisma.testResponse.deleteMany({ where: { userId } }),
    ]);
    res.status(204).end();
  });

  registerTestRoutes(router);

  return router;
}

module.exports = { createDataRouter };
