function baseTemplate(title, intro, body, footer = 'KashiCurrent keeps your appointments and account activity in sync.') {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; color: #1f2937;">
      <h2 style="color: #0f766e;">${title}</h2>
      <p>${intro}</p>
      <div style="padding: 16px; border: 1px solid #d1d5db; border-radius: 8px; background: #f8fafc;">
        ${body}
      </div>
      <p style="margin-top: 16px;">${footer}</p>
    </div>
  `;
}

function verificationEmailTemplate({ name, verificationUrl }) {
  return {
    subject: 'Verify your KashiCurrent account',
    text: `Hello ${name}, verify your KashiCurrent account by opening this link: ${verificationUrl}`,
    html: baseTemplate(
      'Verify Your Account',
      `Hello ${name}, welcome to KashiCurrent.`,
      `
        <p>Please verify your email address to activate your account.</p>
        <p><a href="${verificationUrl}" style="display: inline-block; padding: 12px 18px; background: #0f766e; color: #ffffff; text-decoration: none; border-radius: 6px;">Verify Email</a></p>
        <p>If the button does not work, open this URL:</p>
        <p>${verificationUrl}</p>
      `,
    ),
  };
}

function otpEmailTemplate({ name, otp }) {
  return {
    subject: 'KashiCurrent password reset OTP',
    text: `Hello ${name}, your KashiCurrent password reset OTP is ${otp}. It will expire soon.`,
    html: baseTemplate(
      'Password Reset OTP',
      `Hello ${name}, we received a password reset request.`,
      `
        <p>Use the OTP below to reset your password:</p>
        <h1 style="letter-spacing: 6px; margin: 8px 0; color: #0f766e;">${otp}</h1>
        <p>This OTP expires in a few minutes. If you did not request a reset, you can safely ignore this email.</p>
      `,
    ),
  };
}

function notificationEmailTemplate({ title, message }) {
  return {
    subject: title,
    text: message,
    html: baseTemplate(title, 'You have a new update from KashiCurrent.', `<p>${message}</p>`),
  };
}

export {
  verificationEmailTemplate,
  otpEmailTemplate,
  notificationEmailTemplate,
};

export default {
  verificationEmailTemplate,
  otpEmailTemplate,
  notificationEmailTemplate,
};

