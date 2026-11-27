const jwt = require("jsonwebtoken");
const { jwtSecret, cookieSecure } = require("./config");
const prisma = require("./db");

const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;
const JWT_OPTIONS = { issuer: "genetical-prediction", audience: "web" };
const COOKIE_OPTIONS = { httpOnly: true, secure: cookieSecure, sameSite: "lax", path: "/" };

function startSession(res, userId) {
  const token = jwt.sign({}, jwtSecret, {
    ...JWT_OPTIONS,
    algorithm: "HS256",
    subject: userId,
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, { ...COOKIE_OPTIONS, maxAge: MAX_AGE_SECONDS * 1000 });
}

function endSession(res) {
  res.clearCookie(COOKIE_NAME, COOKIE_OPTIONS);
}

// Kullanıcı her istekte DB'den okunur: silinmiş hesabın token'ı geçersizdir.
async function requireAuth(req, res, next) {
  const unauthorized = () => {
    res.status(401).json({ error: "Oturum açmanız gerekiyor." });
  };
  const token = req.cookies[COOKIE_NAME];
  if (typeof token !== "string") return unauthorized();

  let userId;
  try {
    userId = jwt.verify(token, jwtSecret, { ...JWT_OPTIONS, algorithms: ["HS256"] }).sub;
  } catch {
    return unauthorized();
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return unauthorized();
  req.user = user;
  next();
}

module.exports = { startSession, endSession, requireAuth };
