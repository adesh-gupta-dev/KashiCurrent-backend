import prisma from '../config/prisma.js';
import { notificationEmailTemplate } from '../emails/templates.js';
import { sendEmail } from './email.service.js';

async function createNotification({
  title,
  message,
  type,
  userId,
  electricianId,
  adminId,
  emailTo,
}) {
  let emailSent = false;

  if (emailTo) {
    try {
      const emailPayload = notificationEmailTemplate({ title, message });
      await sendEmail({
        to: emailTo,
        subject: emailPayload.subject,
        text: emailPayload.text,
        html: emailPayload.html,
      });
      emailSent = true;
    } catch (error) {
      console.error('Notification email failed to send:', error.message);
    }
  }

  return prisma.notification.create({
    data: {
      title,
      message,
      type,
      userId,
      electricianId,
      adminId,
      emailSent,
    },
  });
}

export {
  createNotification,
};

export default {
  createNotification,
};
