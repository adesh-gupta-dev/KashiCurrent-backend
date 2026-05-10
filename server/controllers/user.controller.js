import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { haversineDistanceKm } from '../utils/distance.js';
import { ROLES } from '../constants/roles.js';
import { ensurePhoneNumberIsAvailable } from '../services/auth.service.js';

const publicElectricianSelect = {
  id: true,
  fullName: true,
  experienceYears: true,
  serviceArea: true,
  latitude: true,
  longitude: true,
  skills: true,
  rating: true,
  isVerified: true,
  profileImage: true,
  bio: true,
  availabilitySlots: {
    where: {
      isActive: true,
    },
    orderBy: [
      { dayOfWeek: 'asc' },
      { startTime: 'asc' },
    ],
  },
};

const getProfile = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user,
  });
});

function parseCoordinate(value) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
}

const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['fullName', 'phoneNumber', 'address', 'latitude', 'longitude'];
  const updates = allowedFields.reduce((accumulator, key) => {
    if (req.body[key] !== undefined) {
      accumulator[key] = req.body[key];
    }

    return accumulator;
  }, {});

  if (updates.phoneNumber && updates.phoneNumber !== req.user.phoneNumber) {
    await ensurePhoneNumberIsAvailable(updates.phoneNumber, {
      role: ROLES.HOMEOWNER,
      id: req.user.id,
    });
  }

  const updatedUser = await prisma.user.update({
    where: { id: req.user.id },
    data: updates,
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneNumber: true,
      address: true,
      latitude: true,
      longitude: true,
      isVerified: true,
      isBlocked: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    data: updatedUser,
  });
});

const searchElectricians = asyncHandler(async (req, res) => {
  const { skill, serviceArea } = req.query;
  const radiusKm = req.query.radiusKm ? Number(req.query.radiusKm) : 20;

  const latitude = req.query.latitude ? parseCoordinate(req.query.latitude) : parseCoordinate(req.user.latitude);
  const longitude = req.query.longitude ? parseCoordinate(req.query.longitude) : parseCoordinate(req.user.longitude);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);
  const normalizedSkill = String(skill || '').trim().toLowerCase();
  const normalizedServiceArea = String(serviceArea || '').trim().toLowerCase();

  const electricians = await prisma.electrician.findMany({
    where: {
      isVerified: true,
      isBlocked: false,
    },
    select: publicElectricianSelect,
    orderBy: {
      rating: 'desc',
    },
  });

  const hasSkillFilter = Boolean(normalizedSkill);
  const hasServiceAreaFilter = Boolean(normalizedServiceArea);

  const filteredBySearch = hasSkillFilter || hasServiceAreaFilter
    ? electricians.filter((electrician) => {
        const matchesSkill = hasSkillFilter
          ? electrician.skills.some((item) => item.toLowerCase().includes(normalizedSkill))
          : false;
        const matchesServiceArea = hasServiceAreaFilter
          ? String(electrician.serviceArea || '').toLowerCase().includes(normalizedServiceArea)
          : false;

        return matchesSkill || matchesServiceArea;
      })
    : electricians;

  const withDistance = filteredBySearch.map((electrician) => {
    if (!hasCoordinates) {
      return {
        ...electrician,
        distanceKm: null,
      };
    }

    const electricianLatitude = parseCoordinate(electrician.latitude);
    const electricianLongitude = parseCoordinate(electrician.longitude);
    const distanceKm = Number.isFinite(electricianLatitude) && Number.isFinite(electricianLongitude)
      ? haversineDistanceKm(latitude, longitude, electricianLatitude, electricianLongitude)
      : null;

    return {
      ...electrician,
      distanceKm,
    };
  });

  const filtered = hasCoordinates
    ? withDistance.filter((electrician) => electrician.distanceKm === null || electrician.distanceKm <= radiusKm)
      .sort((a, b) => {
        if (a.distanceKm === null) {
          return 1;
        }

        if (b.distanceKm === null) {
          return -1;
        }

        return a.distanceKm - b.distanceKm;
      })
    : withDistance;

  res.status(200).json({
    success: true,
    data: filtered,
  });
});

const createComplaint = asyncHandler(async (req, res) => {
  const { againstElectricianId, againstUserId, subject, description } = req.body;

  if (!againstElectricianId && !againstUserId) {
    throw new ApiError(400, 'A complaint must target either a user or an electrician.');
  }

  const complaint = await prisma.complaint.create({
    data: {
      filedByRole: ROLES.HOMEOWNER,
      filedByUserId: req.user.id,
      againstRole: againstElectricianId ? ROLES.ELECTRICIAN : ROLES.HOMEOWNER,
      againstElectricianId,
      againstUserId,
      subject,
      description,
    },
  });

  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully.',
    data: complaint,
  });
});

export {
  getProfile,
  updateProfile,
  searchElectricians,
  createComplaint,
};

export default {
  getProfile,
  updateProfile,
  searchElectricians,
  createComplaint,
};
