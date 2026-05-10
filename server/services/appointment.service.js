import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import { APPOINTMENT_STATUS } from '../constants/appointment.js';

function normalizeTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

function getDayOfWeek(date) {
  const days = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  return days[new Date(date).getUTCDay()];
}

function isTimeWithinRange(candidate, start, end) {
  return normalizeTime(candidate) >= normalizeTime(start) && normalizeTime(candidate) < normalizeTime(end);
}

async function ensureElectricianAvailability({ electricianId, appointmentDate, appointmentTime, ignoreAppointmentId = null }) {
  const requestedDay = getDayOfWeek(appointmentDate);
  const availability = await prisma.availabilitySlot.findMany({
    where: {
      electricianId,
      dayOfWeek: requestedDay,
      isActive: true,
    },
  });

  const hasValidSlot = availability.some((slot) => isTimeWithinRange(appointmentTime, slot.startTime, slot.endTime));

  if (!hasValidSlot) {
    throw new ApiError(400, 'The electrician is not available at the selected time.');
  }

  const conflictingAppointment = await prisma.appointment.findFirst({
    where: {
      electricianId,
      appointmentDate: new Date(appointmentDate),
      appointmentTime: normalizeTime(appointmentTime),
      status: {
        in: [APPOINTMENT_STATUS.PENDING, APPOINTMENT_STATUS.ACCEPTED, APPOINTMENT_STATUS.COMPLETED],
      },
      ...(ignoreAppointmentId ? { id: { not: ignoreAppointmentId } } : {}),
    },
  });

  if (conflictingAppointment) {
    throw new ApiError(409, 'This slot is already booked.');
  }
}

async function recalculateElectricianRating(electricianId) {
  const aggregate = await prisma.review.aggregate({
    where: { electricianId },
    _avg: { rating: true },
  });

  const average = aggregate._avg.rating || 2.5;

  await prisma.electrician.update({
    where: { id: electricianId },
    data: {
      rating: Number(average).toFixed(1),
    },
  });
}

export {
  normalizeTime,
  getDayOfWeek,
  ensureElectricianAvailability,
  recalculateElectricianRating,
};

export default {
  normalizeTime,
  getDayOfWeek,
  ensureElectricianAvailability,
  recalculateElectricianRating,
};

