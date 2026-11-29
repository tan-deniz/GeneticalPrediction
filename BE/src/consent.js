const prisma = require("./db");

// FE'deki metinler değiştiğinde bu sürümler de artırılmalı (FE/lib/legal.ts ile aynı).
const CONSENT_VERSIONS = {
  PRIVACY_NOTICE: "taslak-4",
  EXPLICIT_CONSENT: "taslak-3",
};

function activeExplicitConsentWhere(userId) {
  return {
    userId,
    type: "EXPLICIT_CONSENT",
    version: CONSENT_VERSIONS.EXPLICIT_CONSENT,
    revokedAt: null,
  };
}

async function hasExplicitConsent(userId) {
  return (await prisma.consent.count({ where: activeExplicitConsentWhere(userId) })) > 0;
}

// Faz 3: genetik/sağlık verisi alan her uçta requireAuth'tan sonra kullanılmalı.
async function requireExplicitConsent(req, res, next) {
  if (await hasExplicitConsent(req.user.id)) return next();
  res.status(403).json({ error: "Bu işlem için açık rıza vermeniz gerekiyor." });
}

module.exports = { CONSENT_VERSIONS, hasExplicitConsent, requireExplicitConsent };
