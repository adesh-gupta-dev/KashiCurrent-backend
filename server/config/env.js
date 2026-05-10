import path from "path";
import dotenv from "dotenv";

// In production hosts like Vercel, environment variables are injected by the platform.
// We only load a local `.env` file when it exists (local dev / tests).
dotenv.config({
  path: path.resolve(process.cwd(), ".env"),
  override: false,
});

const requiredVariables = [
  "DATABASE_URL",
  "JWT_SECRET",
  "EMAIL_VERIFICATION_SECRET",
];

requiredVariables.forEach((key) => {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
});

const env = {
  nodeEnv: process.env.NODE_ENV,
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  emailVerificationSecret: process.env.EMAIL_VERIFICATION_SECRET,
  emailVerificationExpiresIn: process.env.EMAIL_VERIFICATION_EXPIRES_IN || "1d",
  otpExpiresMinutes: Number(process.env.OTP_EXPIRES_MINUTES) || 10,
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  apiBaseUrl:
    process.env.API_BASE_URL || `http://localhost:${process.env.PORT || 5000}`,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3000",
  cookieSecure: String(process.env.COOKIE_SECURE || "false") === "true",
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: String(process.env.SMTP_SECURE || "false") === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    fromEmail: process.env.SMTP_FROM_EMAIL || "no-reply@kashicurrent.com",
    fromName: process.env.SMTP_FROM_NAME || "KashiCurrent",
  },
  supportInboxEmail:
    process.env.SUPPORT_INBOX_EMAIL ||
    process.env.SMTP_FROM_EMAIL ||
    "support@kashicurrent.com",
};

export default env;
