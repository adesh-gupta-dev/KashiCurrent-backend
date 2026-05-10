import ApiError from '../utils/ApiError.js';
import { verifyAccessToken } from '../utils/token.js';
import { findAccountById, getSelectByRole } from '../services/auth.service.js';

async function authenticate(req, res, next) {
  try {
    const bearerToken = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.split(' ')[1]
      : null;
    const token = bearerToken || req.cookies?.token;

    if (!token) {
      return next(new ApiError(401, 'Authentication token is required.'));
    }

    const payload = verifyAccessToken(token);
    const account = await findAccountById(payload.role, payload.sub, getSelectByRole(payload.role));

    if (!account) {
      return next(new ApiError(401, 'Account not found.'));
    }

    if (account.isBlocked) {
      return next(new ApiError(403, 'This account has been blocked.'));
    }

    req.user = {
      id: account.id,
      email: account.email,
      role: payload.role,
      ...account,
    };

    return next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired authentication token.'));
  }
}

function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication is required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'You are not authorized to perform this action.'));
    }

    return next();
  };
}

export {
  authenticate,
  authorize,
};

export default {
  authenticate,
  authorize,
};

