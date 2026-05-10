import app from './app.js';
import env from './config/env.js';
import prisma from './config/prisma.js';
import { verifyEmailTransport } from './services/email.service.js';

const server = app.listen(env.port, () => {
  console.log(`KashiCurrent backend listening on port ${env.port}`);
});

verifyEmailTransport().catch((error) => {
  console.error('SMTP transport verification failed:', error.message);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down gracefully...`);

  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
