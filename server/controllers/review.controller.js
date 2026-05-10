import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { APPOINTMENT_STATUS } from '../constants/appointment.js';
import { recalculateElectricianRating } from '../services/appointment.service.js';
import { createNotification } from '../services/notification.service.js';

const createReview = asyncHandler(async (req, res) => {
  const { appointmentId, rating, comment } = req.body;

  const appointment = await prisma.appointment.findUnique({
    where: { id: appointmentId },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      electrician: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      review: true,
    },
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  if (appointment.userId !== req.user.id) {
    throw new ApiError(403, 'You can only review your own appointments.');
  }

  if (appointment.status !== APPOINTMENT_STATUS.COMPLETED) {
    throw new ApiError(400, 'Only completed appointments can be reviewed.');
  }

  if (appointment.review) {
    throw new ApiError(409, 'This appointment has already been reviewed.');
  }

  const review = await prisma.review.create({
    data: {
      appointmentId,
      electricianId: appointment.electricianId,
      userId: req.user.id,
      rating,
      comment,
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      electrician: {
        select: {
          id: true,
          fullName: true,
          email: true,
          rating: true,
        },
      },
    },
  });

  await recalculateElectricianRating(appointment.electricianId);

  await createNotification({
    title: 'New review received',
    message: `${appointment.user.fullName} left a ${rating}-star review.`,
    type: 'REVIEW',
    electricianId: appointment.electricianId,
    emailTo: appointment.electrician.email,
  });

  res.status(201).json({
    success: true,
    message: 'Review submitted successfully.',
    data: review,
  });
});

const getElectricianReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: {
      electricianId: req.params.electricianId,
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
        },
      },
      appointment: {
        select: {
          id: true,
          serviceType: true,
          appointmentDate: true,
          status: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    data: reviews,
  });
});

export {
  createReview,
  getElectricianReviews,
};

export default {
  createReview,
  getElectricianReviews,
};
