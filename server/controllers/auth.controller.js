import prisma from '../config/prisma.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ROLES } from '../constants/roles.js';
import { ensureEmailIsAvailable, ensurePhoneNumberIsAvailable, findAccountByEmail, getModelByRole, comparePassword, hashPassword, sanitizeAccount } from '../services/auth.service.js';
import { generateAccessToken, generateEmailVerificationToken, verifyEmailVerificationToken } from '../utils/token.js';
import { sendEmail } from '../services/email.service.js';
import { verificationEmailTemplate, otpEmailTemplate } from '../emails/templates.js';
import { generateOtp } from '../utils/otp.js';

const authCookieOptions = {
  httpOnly: true,
  secure: env.cookieSecure,
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

function setAuthCookie(res, token) {
  res.cookie('token', token, {
    ...authCookieOptions,
  });
}

function requiresVerifiedEmailForLogin(role) {
  return [ROLES.HOMEOWNER, ROLES.ELECTRICIAN, ROLES.ADMIN].includes(role);
}

async function sendVerificationEmail({ id, role, fullName, email }) {
  const token = generateEmailVerificationToken({
    sub: id,
    role,
    email,
  });

  const verificationUrl = `${env.clientUrl}/verify-email?token=${token}`;
  const emailPayload = verificationEmailTemplate({
    name: fullName,
    verificationUrl,
  });

  await sendEmail({
    to: email,
    subject: emailPayload.subject,
    text: emailPayload.text,
    html: emailPayload.html,
  });
}

const registerHomeowner = asyncHandler(async (req, res) => {
  const { fullName, email, phoneNumber, password, address, latitude, longitude } = req.body;

  await ensureEmailIsAvailable(email);
  await ensurePhoneNumberIsAvailable(phoneNumber);

  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      phoneNumber,
      password: await hashPassword(password),
      address,
      latitude,
      longitude,
    },
  });

  await sendVerificationEmail({
    id: user.id,
    role: ROLES.HOMEOWNER,
    fullName: user.fullName,
    email: user.email,
  });

  res.status(201).json({
    success: true,
    message: 'Homeowner registered successfully. A verification email has been sent.',
    data: sanitizeAccount(ROLES.HOMEOWNER, user),
  });
});

const registerElectrician = asyncHandler(async (req, res) => {
  const {
    fullName,
    email,
    phoneNumber,
    password,
    experienceYears,
    serviceArea,
    latitude,
    longitude,
    skills,
    profileImage,
    bio,
  } = req.body;

  await ensureEmailIsAvailable(email);
  await ensurePhoneNumberIsAvailable(phoneNumber);

  const electrician = await prisma.electrician.create({
    data: {
      fullName,
      email,
      phoneNumber,
      password: await hashPassword(password),
      experienceYears,
      serviceArea,
      latitude,
      longitude,
      skills,
      profileImage,
      bio,
    },
  });

  await sendVerificationEmail({
    id: electrician.id,
    role: ROLES.ELECTRICIAN,
    fullName: electrician.fullName,
    email: electrician.email,
  });

  res.status(201).json({
    success: true,
    message: 'Electrician registered successfully. A verification email has been sent.',
    data: sanitizeAccount(ROLES.ELECTRICIAN, electrician),
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const accountRecord = await findAccountByEmail(email);

  if (!accountRecord) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const { role, account } = accountRecord;
  const passwordMatches = await comparePassword(password, account.password);

  if (!passwordMatches) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (requiresVerifiedEmailForLogin(role) && !account.isVerified) {
    throw new ApiError(403, 'Please verify your email before logging in.');
  }

  if (account.isBlocked) {
    throw new ApiError(403, 'This account has been blocked by the administrator.');
  }

  const token = generateAccessToken({
    sub: account.id,
    role,
    email: account.email,
  });

  setAuthCookie(res, token);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: {
      token,
      role,
      user: sanitizeAccount(role, account),
    },
  });
});

const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.query;
  let payload;

  try {
    payload = verifyEmailVerificationToken(token);
  } catch (error) {
    throw new ApiError(400, 'Invalid or expired email verification link.');
  }

  const model = getModelByRole(payload.role);
  const account = await model.findUnique({
    where: { id: payload.sub },
  });

  if (!account || account.email !== payload.email) {
    throw new ApiError(400, 'Invalid email verification link.');
  }

  await model.update({
    where: { id: account.id },
    data: {
      isVerified: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Email verified successfully. You can now log in.',
  });
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  const accountRecord = await findAccountByEmail(email);

  if (!accountRecord) {
    res.status(200).json({
      success: true,
      message: 'If an account with this email exists, an OTP has been sent.',
    });
    return;
  }

  const otp = generateOtp();
  const expiresAt = new Date(Date.now() + env.otpExpiresMinutes * 60 * 1000);

  await prisma.passwordResetOtp.updateMany({
    where: {
      email,
      isUsed: false,
    },
    data: {
      isUsed: true,
    },
  });

  await prisma.passwordResetOtp.create({
    data: {
      email,
      role: accountRecord.role,
      otp,
      expiresAt,
    },
  });

  const emailPayload = otpEmailTemplate({
    name: accountRecord.account.fullName,
    otp,
  });

  await sendEmail({
    to: email,
    subject: emailPayload.subject,
    text: emailPayload.text,
    html: emailPayload.html,
  });

  res.status(200).json({
    success: true,
    message: 'If an account with this email exists, an OTP has been sent.',
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, newPassword } = req.body;

  const otpRecord = await prisma.passwordResetOtp.findFirst({
    where: {
      email,
      otp,
      isUsed: false,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!otpRecord) {
    throw new ApiError(400, 'Invalid or expired OTP.');
  }

  const model = getModelByRole(otpRecord.role);
  const accountRecord = await model.findUnique({
    where: { email },
  });

  if (!accountRecord) {
    throw new ApiError(404, 'Account not found.');
  }

  await model.update({
    where: { id: accountRecord.id },
    data: {
      password: await hashPassword(newPassword),
    },
  });

  await prisma.passwordResetOtp.update({
    where: { id: otpRecord.id },
    data: {
      isUsed: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Password reset successfully.',
  });
});

const logout = asyncHandler(async (req, res) => {
  res.clearCookie('token', authCookieOptions);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

export {
  registerHomeowner,
  registerElectrician,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
  getCurrentUser,
};

export default {
  registerHomeowner,
  registerElectrician,
  login,
  verifyEmail,
  forgotPassword,
  resetPassword,
  logout,
  getCurrentUser,
};
