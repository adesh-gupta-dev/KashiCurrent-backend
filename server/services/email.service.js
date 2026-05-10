import nodemailer from 'nodemailer';

import env from '../config/env.js';

let transporter;
let transporterVerified = false;

function hasSmtpCredentials() {
  return Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
}

function getTransporter() {
  if (transporter) {
    return transporter;
  }

  transporter = hasSmtpCredentials()
    ? nodemailer.createTransport({
        host: env.smtp.host,
        port: env.smtp.port,
        secure: env.smtp.secure || env.smtp.port === 465,
        auth: {
          user: env.smtp.user,
          pass: env.smtp.pass,
        },
      })
    : nodemailer.createTransport({
        jsonTransport: true,
      });

  return transporter;
}

async function verifyEmailTransport() {
  if (!hasSmtpCredentials()) {
    if (env.nodeEnv !== 'production') {
      console.warn('SMTP credentials are missing. Email will use Nodemailer JSON transport.');
    }
    return false;
  }

  if (transporterVerified) {
    return true;
  }

  await getTransporter().verify();
  transporterVerified = true;
  console.log(`SMTP transport verified for ${env.smtp.host}:${env.smtp.port}`);
  return true;
}

async function sendEmail({ to, subject, html, text, replyTo }) {
  await verifyEmailTransport();

  const mailOptions = {
    from: `"${env.smtp.fromName}" <${env.smtp.fromEmail}>`,
    to,
    subject,
    html,
    text,
    ...(replyTo ? { replyTo } : {}),
  };

  const info = await getTransporter().sendMail(mailOptions);

  if (hasSmtpCredentials()) {
    if (!info.accepted || info.accepted.length === 0) {
      throw new Error(`Email delivery was not accepted for ${to}.`);
    }

    console.log(`Email accepted for delivery to ${info.accepted.join(', ')}.`);
  } else if (env.nodeEnv !== 'production') {
    console.log('Email captured by JSON transport for local development.');
  }

  return info;
}

export {
  sendEmail,
  verifyEmailTransport,
};

export default {
  sendEmail,
  verifyEmailTransport,
};
