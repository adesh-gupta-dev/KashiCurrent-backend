import { Prisma } from '@prisma/client';

import ApiError from '../utils/ApiError.js';

function notFoundHandler(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.originalUrl}`));
}

function errorHandler(error, req, res, next) {
  let normalizedError = error;

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      const targets = Array.isArray(error.meta?.target) ? error.meta.target.join(', ') : 'record';
      normalizedError = new ApiError(409, `A record with the same ${targets} already exists.`);
    }

    if (error.code === 'P2025') {
      normalizedError = new ApiError(404, 'The requested record was not found.');
    }
  }

  const statusCode = normalizedError.statusCode || 500;
  const message = normalizedError.message || 'Internal server error.';
  const shouldLogError = !['production', 'test'].includes(process.env.NODE_ENV);

  if (shouldLogError) {
    console.error(normalizedError);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(normalizedError.details ? { details: normalizedError.details } : {}),
    ...(shouldLogError && !normalizedError.isOperational
      ? { stack: normalizedError.stack }
      : {}),
  });
}

export {
  notFoundHandler,
  errorHandler,
};

export default {
  notFoundHandler,
  errorHandler,
};
