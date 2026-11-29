const { z } = require("zod");
const prisma = require("../db");
const { encryptJson, decryptJson } = require("../crypto");
const { validate } = require("../validate");
const { TESTS, TEST_TYPES } = require("../tests/definitions");
const { SCHEMAS, answeredCount } = require("../tests/schema");
const { INSIGHTS } = require("../tests/insights");
const { dayKey, addDays } = require("../tests/days");
const { computeCompletion, DAILY_WINDOW } = require("../dashboard");
const { buildResults } = require("../tests/findings");

const HISTORY_DAYS = 14;
const NO_DAY = "-";

// Rotalar data.js içindeki yönlendiriciye eklenir; oturum, tamamlanmış hesap ve açık rıza
// korumaları orada bir kez uygulanır.
function registerTestRoutes(router) {
  router.get("/tests/definitions", (req, res) => {
    res.json({ tests: TESTS });
  });

  // ------------------------------------------------ Günlük Yaşantı (günde bir kayıt)
  const dailyBody = z.object({ answers: SCHEMAS.daily }).strict();

  async function loadDaily(userId) {
    const today = dayKey();
    const rows = await prisma.testResponse.findMany({
      where: { userId, type: TEST_TYPES.daily, day: { gte: addDays(today, -(HISTORY_DAYS - 1)) } },
      orderBy: { day: "desc" },
    });
    const entries = rows.map((row) => ({ day: row.day, answers: decryptJson(row.dataEncrypted) }));
    const current = entries.find((entry) => entry.day === today);
    return {
      today: current && { day: today, answers: current.answers, insights: INSIGHTS.daily(current.answers) },
      history: entries.map(({ day, answers }) => ({
        day,
        mood: answers.mood ?? null,
        energy: answers.energy ?? null,
        stress: answers.stress ?? null,
        sleepHours: answers.sleepHours ?? null,
      })),
      daysLast7: entries.filter((entry) => entry.day >= addDays(today, -(DAILY_WINDOW - 1))).length,
    };
  }

  router.get("/tests/daily", async (req, res) => {
    res.json(await loadDaily(req.user.id));
  });

  router.put("/tests/daily", validate(dailyBody), async (req, res) => {
    const userId = req.user.id;
    const day = dayKey();
    const dataEncrypted = encryptJson(req.valid.answers);
    const type = TEST_TYPES.daily;
    // Gün sunucuda belirlenir; istemci başka bir güne kayıt yazamaz. Aynı gün yeniden çözülürse güncellenir.
    await prisma.testResponse.upsert({
      where: { userId_type_day: { userId, type, day } },
      create: { userId, type, day, dataEncrypted },
      update: { dataEncrypted },
    });
    res.json(await loadDaily(userId));
  });

  // ------------------------------------------- Genetik Bağlam ve Sağlık Kapsam (tek kayıt)
  for (const key of ["genetic", "health"]) {
    const type = TEST_TYPES[key];
    const body = z.object({ answers: SCHEMAS[key] }).strict();

    async function load(userId) {
      const row = await prisma.testResponse.findUnique({
        where: { userId_type_day: { userId, type, day: NO_DAY } },
      });
      if (!row) return { answers: null, updatedAt: null, insights: null };
      const answers = decryptJson(row.dataEncrypted);
      return { answers, updatedAt: row.updatedAt, insights: INSIGHTS[key](answers) };
    }

    router.get(`/tests/${key}`, async (req, res) => {
      res.json(await load(req.user.id));
    });

    router.put(`/tests/${key}`, validate(body), async (req, res) => {
      const userId = req.user.id;
      const dataEncrypted = encryptJson(req.valid.answers);
      await prisma.testResponse.upsert({
        where: { userId_type_day: { userId, type, day: NO_DAY } },
        create: { userId, type, day: NO_DAY, dataEncrypted },
        update: { dataEncrypted },
      });
      res.json(await load(userId));
    });
  }

  // Bulgular özeti ve tavsiyeler (Ana sayfa, Sonuçlar ve Tavsiyeler sayfaları kullanır).
  router.get("/results", async (req, res) => {
    const userId = req.user.id;
    const today = dayKey();
    const rows = await prisma.testResponse.findMany({
      where: {
        userId,
        OR: [
          { type: { in: [TEST_TYPES.genetic, TEST_TYPES.health] } },
          { type: TEST_TYPES.daily, day: { gte: addDays(today, -(DAILY_WINDOW - 1)) } },
        ],
      },
      orderBy: { day: "desc" },
      select: { type: true, day: true, dataEncrypted: true },
    });
    const answersOf = (type) => {
      const row = rows.find((r) => r.type === type);
      return row ? decryptJson(row.dataEncrypted) : null;
    };
    const dailyEntries = rows
      .filter((r) => r.type === TEST_TYPES.daily)
      .map((r) => ({ day: r.day, answers: decryptJson(r.dataEncrypted) }));
    res.json(
      buildResults({ dailyEntries, genetic: answersOf(TEST_TYPES.genetic), health: answersOf(TEST_TYPES.health) }),
    );
  });

  // ------------------------------------------------------------------- Ana sayfa özeti
  router.get("/dashboard", async (req, res) => {
    const userId = req.user.id;
    const today = dayKey();
    const rows = await prisma.testResponse.findMany({
      where: {
        userId,
        OR: [
          { type: { in: [TEST_TYPES.genetic, TEST_TYPES.health] } },
          { type: TEST_TYPES.daily, day: { gte: addDays(today, -(DAILY_WINDOW - 1)) } },
        ],
      },
      select: { type: true, day: true, dataEncrypted: true },
    });
    const answersOf = (type) => {
      const row = rows.find((r) => r.type === type);
      return row ? decryptJson(row.dataEncrypted) : null;
    };
    const daily = rows.filter((r) => r.type === TEST_TYPES.daily);
    const progress = (key) => ({
      answered: answeredCount(key, answersOf(TEST_TYPES[key])),
      total: TESTS[key].questions.length,
    });
    const genetic = progress("genetic");
    const health = progress("health");
    const daysLast7 = daily.length;

    res.json({
      completion: computeCompletion({ genetic, health, daysLast7 }),
      tests: {
        daily: { doneToday: daily.some((r) => r.day === today), daysLast7 },
        genetic,
        health,
      },
    });
  });
}

module.exports = { registerTestRoutes };
