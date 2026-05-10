import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { APPOINTMENT_STATUS } from '../constants/appointment.js';
import { ROLES } from '../constants/roles.js';
import { normalizeTime, ensureElectricianAvailability } from '../services/appointment.service.js';
import { createNotification } from '../services/notification.service.js';

const appointmentInclude = {
  user: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneNumber: true,
      address: true,
    },
  },
  electrician: {
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneNumber: true,
      serviceArea: true,
      skills: true,
      rating: true,
    },
  },
  review: true,
};

function assertFutureDate(appointmentDate) {
  const date = new Date(appointmentDate);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, 'Invalid appointment date.');
  }

  if (date < new Date(new Date().toDateString())) {
    throw new ApiError(400, 'Appointment date cannot be in the past.');
  }
}

const createAppointment = asyncHandler(async (req, res) => {
  const {
    electricianId,
    appointmentDate,
    appointmentTime,
    serviceType,
    issueDescription,
    appointmentAddress,
  } = req.body;

  assertFutureDate(appointmentDate);

  const electrician = await prisma.electrician.findUnique({
    where: { id: electricianId },
  });

  if (!electrician || electrician.isBlocked || !electrician.isVerified) {
    throw new ApiError(404, 'Electrician not available for booking.');
  }

  await ensureElectricianAvailability({
    electricianId,
    appointmentDate,
    appointmentTime,
  });

  const appointment = await prisma.appointment.create({
    data: {
      userId: req.user.id,
      electricianId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: normalizeTime(appointmentTime),
      serviceType,
      issueDescription,
      appointmentAddress,
      status: APPOINTMENT_STATUS.PENDING,
    },
    include: appointmentInclude,
  });

  await Promise.all([
    createNotification({
      title: 'Appointment booked',
      message: `Your appointment with ${electrician.fullName} is pending confirmation.`,
      type: 'APPOINTMENT',
      userId: req.user.id,
      emailTo: req.user.email,
    }),
    createNotification({
      title: 'New appointment request',
      message: `${req.user.fullName} requested a ${serviceType} appointment on ${appointmentDate} at ${normalizeTime(appointmentTime)}.`,
      type: 'APPOINTMENT',
      electricianId,
      emailTo: electrician.email,
    }),
  ]);

  res.status(201).json({
    success: true,
    message: 'Appointment booked successfully.',
    data: appointment,
  });
});

const getMyAppointments = asyncHandler(async (req, res) => {
  let whereClause;

  if (req.user.role === ROLES.HOMEOWNER) {
    whereClause = { userId: req.user.id };
  } else if (req.user.role === ROLES.ELECTRICIAN) {
    whereClause = { electricianId: req.user.id };
  } else {
    whereClause = {};
  }

  if (req.query.status) {
    whereClause.status = req.query.status;
  }

  const appointments = await prisma.appointment.findMany({
    where: whereClause,
    include: appointmentInclude,
    orderBy: [
      { appointmentDate: 'desc' },
      { appointmentTime: 'desc' },
    ],
  });

  res.status(200).json({
    success: true,
    data: appointments,
  });
});

const getAppointmentById = asyncHandler(async (req, res) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include: appointmentInclude,
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  const isOwner = (
    req.user.role === ROLES.ADMIN
    || appointment.userId === req.user.id
    || appointment.electricianId === req.user.id
  );

  if (!isOwner) {
    throw new ApiError(403, 'You are not authorized to view this appointment.');
  }

  res.status(200).json({
    success: true,
    data: appointment,
  });
});

const rescheduleAppointment = asyncHandler(async (req, res) => {
  const { appointmentDate, appointmentTime } = req.body;
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include: appointmentInclude,
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  if (req.user.role !== ROLES.ADMIN && appointment.userId !== req.user.id) {
    throw new ApiError(403, 'Only the homeowner or admin can reschedule this appointment.');
  }

  if ([APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED].includes(appointment.status)) {
    throw new ApiError(400, 'Completed or cancelled appointments cannot be rescheduled.');
  }

  assertFutureDate(appointmentDate);

  await ensureElectricianAvailability({
    electricianId: appointment.electricianId,
    appointmentDate,
    appointmentTime,
    ignoreAppointmentId: appointment.id,
  });

  const updatedAppointment = await prisma.appointment.update({
    where: { id: appointment.id },
    data: {
      appointmentDate: new Date(appointmentDate),
      appointmentTime: normalizeTime(appointmentTime),
      status: APPOINTMENT_STATUS.PENDING,
    },
    include: appointmentInclude,
  });

  await Promise.all([
    createNotification({
      title: 'Appointment rescheduled',
      message: `Your appointment was rescheduled to ${appointmentDate} at ${normalizeTime(appointmentTime)}.`,
      type: 'APPOINTMENT',
      userId: appointment.userId,
      emailTo: appointment.user.email,
    }),
    createNotification({
      title: 'Appointment updated',
      message: `${appointment.user.fullName} rescheduled the appointment to ${appointmentDate} at ${normalizeTime(appointmentTime)}.`,
      type: 'APPOINTMENT',
      electricianId: appointment.electricianId,
      emailTo: appointment.electrician.email,
    }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Appointment rescheduled successfully.',
    data: updatedAppointment,
  });
});

const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include: appointmentInclude,
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  if (req.user.role !== ROLES.ADMIN && appointment.electricianId !== req.user.id) {
    throw new ApiError(403, 'Only the assigned electrician or admin can update this appointment.');
  }

  if ([APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED].includes(appointment.status)) {
    throw new ApiError(400, 'Completed or cancelled appointments cannot be changed.');
  }

  if (status === APPOINTMENT_STATUS.ACCEPTED && appointment.status !== APPOINTMENT_STATUS.PENDING) {
    throw new ApiError(400, 'Only pending appointments can be accepted.');
  }

  if (status === APPOINTMENT_STATUS.REJECTED && appointment.status !== APPOINTMENT_STATUS.PENDING) {
    throw new ApiError(400, 'Only pending appointments can be rejected.');
  }

  if (status === APPOINTMENT_STATUS.COMPLETED && appointment.status !== APPOINTMENT_STATUS.ACCEPTED) {
    throw new ApiError(400, 'Only accepted appointments can be marked as completed.');
  }

  const updatedAppointment = await prisma.appointment.update({
    where: { id: appointment.id },
    data: {
      status,
    },
    include: appointmentInclude,
  });

  await Promise.all([
    createNotification({
      title: 'Appointment status updated',
      message: `Your appointment status is now ${status}.`,
      type: 'APPOINTMENT',
      userId: appointment.userId,
      emailTo: appointment.user.email,
    }),
    createNotification({
      title: 'Appointment status updated',
      message: `Appointment for ${appointment.user.fullName} is now ${status}.`,
      type: 'APPOINTMENT',
      electricianId: appointment.electricianId,
      emailTo: appointment.electrician.email,
    }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Appointment status updated successfully.',
    data: updatedAppointment,
  });
});

const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await prisma.appointment.findUnique({
    where: { id: req.params.id },
    include: appointmentInclude,
  });

  if (!appointment) {
    throw new ApiError(404, 'Appointment not found.');
  }

  const isAuthorized = req.user.role === ROLES.ADMIN || appointment.userId === req.user.id;

  if (!isAuthorized) {
    throw new ApiError(403, 'Only the homeowner or admin can cancel this appointment.');
  }

  if ([APPOINTMENT_STATUS.CANCELLED, APPOINTMENT_STATUS.COMPLETED].includes(appointment.status)) {
    throw new ApiError(400, 'Completed or cancelled appointments cannot be cancelled.');
  }

  const updatedAppointment = await prisma.appointment.update({
    where: { id: appointment.id },
    data: {
      status: APPOINTMENT_STATUS.CANCELLED,
    },
    include: appointmentInclude,
  });

  await Promise.all([
    createNotification({
      title: 'Appointment cancelled',
      message: 'Your appointment has been cancelled.',
      type: 'APPOINTMENT',
      userId: appointment.userId,
      emailTo: appointment.user.email,
    }),
    createNotification({
      title: 'Appointment cancelled',
      message: `${appointment.user.fullName} cancelled the appointment.`,
      type: 'APPOINTMENT',
      electricianId: appointment.electricianId,
      emailTo: appointment.electrician.email,
    }),
  ]);

  res.status(200).json({
    success: true,
    message: 'Appointment cancelled successfully.',
    data: updatedAppointment,
  });
});

export {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  rescheduleAppointment,
  updateAppointmentStatus,
  cancelAppointment,
};

export default {
  createAppointment,
  getMyAppointments,
  getAppointmentById,
  rescheduleAppointment,
  updateAppointmentStatus,
  cancelAppointment,
};
