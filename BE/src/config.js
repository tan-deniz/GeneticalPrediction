require("dotenv").config({ quiet: true });

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Eksik ortam değişkeni: ${name}`);
  return value;
}

const encryptionKey = Buffer.from(required("DATA_ENCRYPTION_KEY"), "base64");
if (encryptionKey.length !== 32) {
  throw new Error("DATA_ENCRYPTION_KEY base64 kodlu 32 bayt olmalı");
}

const jwtSecret = required("JWT_SECRET");
if (jwtSecret.length < 32) throw new Error("JWT_SECRET en az 32 karakter olmalı");

module.exports = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: required("DATABASE_URL"),
  corsOrigins: (process.env.CORS_ORIGINS || "http://localhost:3000")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
  encryptionKey,
  jwtSecret,
  // Yalnızca HTTPS'siz yerel kullanımda "false" yapılmalı.
  cookieSecure: process.env.COOKIE_SECURE !== "false",
};
