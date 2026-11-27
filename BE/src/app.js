const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { corsOrigins } = require("./config");
const prisma = require("./db");
const { createAuthRouter } = require("./routes/auth");
const { createDataRouter } = require("./routes/data");

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: corsOrigins, credentials: true }));

  // CSRF: SameSite=Lax cookie'ye ek olarak yabancı origin'den gelen yazma istekleri reddedilir.
  app.use((req, res, next) => {
    const { origin } = req.headers;
    const readOnly = ["GET", "HEAD", "OPTIONS"].includes(req.method);
    if (!readOnly && origin && !corsOrigins.includes(origin)) {
      return res.status(403).json({ error: "İzin verilmeyen kaynak." });
    }
    next();
  });

  app.use(express.json({ limit: "100kb" }));
  app.use(cookieParser());

  app.get("/", (req, res) => {
    res.json({ project: "GeneticalPrediction", service: "backend", status: "running" });
  });

  app.get("/api/health", async (req, res) => {
    const timestamp = new Date().toISOString();
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: "ok", database: "ok", timestamp });
    } catch (error) {
      console.error("Database health check failed", error);
      res.status(503).json({ status: "error", database: "error", timestamp });
    }
  });

  app.use(
    "/api/auth",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      next();
    },
    createAuthRouter(),
  );

  app.use(
    "/api",
    (req, res, next) => {
      res.set("Cache-Control", "no-store");
      next();
    },
    createDataRouter(),
  );

  app.use((req, res) => {
    res.status(404).json({ error: "Bulunamadı." });
  });

  app.use((error, req, res, next) => {
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    if (status === 500) console.error(error);
    res.status(status).json({ error: status === 500 ? "Sunucu hatası." : "Geçersiz istek." });
  });

  return app;
}

module.exports = { createApp };
