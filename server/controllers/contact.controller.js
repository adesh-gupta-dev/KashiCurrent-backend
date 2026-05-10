import env from '../config/env.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendEmail } from '../services/email.service.js';

const submitContactForm = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const normalizedSubject = `[KashiCurrent Contact] ${subject}`;
  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    message,
  ].join('\n');
  const html = `
    <div>
      <p><strong>Name:</strong> ${name}</p>
      <p><strong>Email:</strong> ${email}</p>
      <p><strong>Subject:</strong> ${subject}</p>
      <p><strong>Message:</strong></p>
      <p>${message.replace(/\n/g, '<br />')}</p>
    </div>
  `;

  await sendEmail({
    to: env.supportInboxEmail,
    subject: normalizedSubject,
    text,
    html,
    replyTo: email,
  });

  res.status(200).json({
    success: true,
    message: 'Your message has been sent. Our team will follow up shortly.',
  });
});

export {
  submitContactForm,
};

export default {
  submitContactForm,
};
