import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { normalizeTime } from '../services/appointment.service.js';

function assertTimeRange(startTime, endTime) {
  if (normalizeTime(startTime) >= normalizeTime(endTime)) {
    throw new ApiError(400, 'Start time must be earlier than end time.');
  }
}

const createAvailability = asyncHandler(async (req, res) => {
  const { daysOfWeek, startTime, endTime, timezone } = req.body;
  assertTimeRange(startTime, endTime);

  const createdSlots = await Promise.all(daysOfWeek.map((dayOfWeek) => prisma.availabilitySlot.create({
    data: {
      electricianId: req.user.id,
      dayOfWeek,
      startTime: normalizeTime(startTime),
      endTime: normalizeTime(endTime),
      timezone: timezone || 'Asia/Kolkata',
    },
  })));

  res.status(201).json({
    success: true,
    message: 'Availability slots created successfully.',
    data: createdSlots,
  });
});

const getMyAvailability = asyncHandler(async (req, res) => {
  const slots = await prisma.availabilitySlot.findMany({
    where: {
      electricianId: req.user.id,
    },
    orderBy: [
      { dayOfWeek: 'asc' },
      { startTime: 'asc' },
    ],
  });

  res.status(200).json({
    success: true,
    data: slots,
  });
});

const updateAvailability = asyncHandler(async (req, res) => {
  const slot = await prisma.availabilitySlot.findUnique({
    where: { id: req.params.id },
  });

  if (!slot) {
    throw new ApiError(404, 'Availability slot not found.');
  }

  if (slot.electricianId !== req.user.id) {
    throw new ApiError(403, 'You can only update your own availability slots.');
  }

  const startTime = req.body.startTime || slot.startTime;
  const endTime = req.body.endTime || slot.endTime;
  assertTimeRange(startTime, endTime);

  const updatedSlot = await prisma.availabilitySlot.update({
    where: { id: req.params.id },
    data: {
      ...req.body,
      ...(req.body.startTime ? { startTime: normalizeTime(req.body.startTime) } : {}),
      ...(req.body.endTime ? { endTime: normalizeTime(req.body.endTime) } : {}),
    },
  });

  res.status(200).json({
    success: true,
    message: 'Availability slot updated successfully.',
    data: updatedSlot,
  });
});

const deleteAvailability = asyncHandler(async (req, res) => {
  const slot = await prisma.availabilitySlot.findUnique({
    where: { id: req.params.id },
  });

  if (!slot) {
    throw new ApiError(404, 'Availability slot not found.');
  }

  if (slot.electricianId !== req.user.id) {
    throw new ApiError(403, 'You can only delete your own availability slots.');
  }

  await prisma.availabilitySlot.delete({
    where: { id: req.params.id },
  });

  res.status(200).json({
    success: true,
    message: 'Availability slot deleted successfully.',
  });
});

const getElectricianAvailability = asyncHandler(async (req, res) => {
  const slots = await prisma.availabilitySlot.findMany({
    where: {
      electricianId: req.params.electricianId,
      isActive: true,
    },
    orderBy: [
      { dayOfWeek: 'asc' },
      { startTime: 'asc' },
    ],
  });

  res.status(200).json({
    success: true,
    data: slots,
  });
});

export {
  createAvailability,
  getMyAvailability,
  updateAvailability,
  deleteAvailability,
  getElectricianAvailability,
};

export default {
  createAvailability,
  getMyAvailability,
  updateAvailability,
  deleteAvailability,
  getElectricianAvailability,
};

