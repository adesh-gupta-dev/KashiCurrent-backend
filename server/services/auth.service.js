import bcrypt from 'bcrypt';

import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { ROLES } from '../constants/roles.js';
import { homeownerSelect, electricianSelect, adminSelect } from '../models/selectors.js';

function getModelByRole(role) {
  switch (role) {
    case ROLES.HOMEOWNER:
      return prisma.user;
    case ROLES.ELECTRICIAN:
      return prisma.electrician;
    case ROLES.ADMIN:
      return prisma.admin;
    default:
      throw new ApiError(400, 'Invalid account role.');
  }
}

function getSelectByRole(role) {
  switch (role) {
    case ROLES.HOMEOWNER:
      return homeownerSelect;
    case ROLES.ELECTRICIAN:
      return electricianSelect;
    case ROLES.ADMIN:
      return adminSelect;
    default:
      throw new ApiError(400, 'Invalid account role.');
  }
}

async function ensureEmailIsAvailable(email) {
  const [user, electrician, admin] = await Promise.all([
    prisma.user.findUnique({ where: { email } }),
    prisma.electrician.findUnique({ where: { email } }),
    prisma.admin.findUnique({ where: { email } }),
  ]);

  if (user || electrician || admin) {
    throw new ApiError(409, 'An account with this email already exists.');
  }
}

async function findAccountByPhoneNumber(phoneNumber) {
  if (!phoneNumber) {
    return null;
  }

  const [admin, electrician, homeowner] = await Promise.all([
    prisma.admin.findFirst({ where: { phoneNumber } }),
    prisma.electrician.findUnique({ where: { phoneNumber } }),
    prisma.user.findUnique({ where: { phoneNumber } }),
  ]);

  if (admin) {
    return { role: ROLES.ADMIN, account: admin };
  }

  if (electrician) {
    return { role: ROLES.ELECTRICIAN, account: electrician };
  }

  if (homeowner) {
    return { role: ROLES.HOMEOWNER, account: homeowner };
  }

  return null;
}

async function ensurePhoneNumberIsAvailable(phoneNumber, excludeAccount = null) {
  if (!phoneNumber) {
    return;
  }

  const existingAccount = await findAccountByPhoneNumber(phoneNumber);

  if (
    existingAccount &&
    !(
      excludeAccount &&
      existingAccount.role === excludeAccount.role &&
      existingAccount.account.id === excludeAccount.id
    )
  ) {
    throw new ApiError(409, 'An account with this phone number already exists.');
  }
}

async function findAccountByEmail(email) {
  const [admin, electrician, homeowner] = await Promise.all([
    prisma.admin.findUnique({ where: { email } }),
    prisma.electrician.findUnique({ where: { email } }),
    prisma.user.findUnique({ where: { email } }),
  ]);

  if (admin) {
    return { role: ROLES.ADMIN, account: admin };
  }

  if (electrician) {
    return { role: ROLES.ELECTRICIAN, account: electrician };
  }

  if (homeowner) {
    return { role: ROLES.HOMEOWNER, account: homeowner };
  }

  return null;
}

async function findAccountById(role, id, select = null) {
  const model = getModelByRole(role);
  return model.findUnique({
    where: { id },
    ...(select ? { select } : {}),
  });
}

async function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

async function hashPassword(password) {
  return bcrypt.hash(password, 12);
}

function sanitizeAccount(role, account) {
  if (!account) {
    return null;
  }

  const select = getSelectByRole(role);
  return Object.keys(select).reduce((accumulator, key) => {
    if (typeof select[key] === 'boolean' && select[key]) {
      accumulator[key] = account[key];
    }

    return accumulator;
  }, {});
}

export {
  getModelByRole,
  getSelectByRole,
  ensureEmailIsAvailable,
  ensurePhoneNumberIsAvailable,
  findAccountByPhoneNumber,
  findAccountByEmail,
  findAccountById,
  comparePassword,
  hashPassword,
  sanitizeAccount,
};

export default {
  getModelByRole,
  getSelectByRole,
  ensureEmailIsAvailable,
  ensurePhoneNumberIsAvailable,
  findAccountByPhoneNumber,
  findAccountByEmail,
  findAccountById,
  comparePassword,
  hashPassword,
  sanitizeAccount,
};
