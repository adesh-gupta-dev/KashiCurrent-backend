import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ROLES } from '../constants/roles.js';
import { ensurePhoneNumberIsAvailable } from '../services/auth.service.js';
import { haversineDistanceKm } from '../utils/distance.js';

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
};

const searchElectriciansPublic = asyncHandler(async (req, res) => {
  const { skill, serviceArea } = req.query;
  const radiusKm = req.query.radiusKm ? Number(req.query.radiusKm) : 20;
  const latitude = parseCoordinate(req.query.latitude);
  const longitude = parseCoordinate(req.query.longitude);
  const hasCoordinates = Number.isFinite(latitude) && Number.isFinite(longitude);

  const normalizedSkill = String(skill || '').trim().toLowerCase();
  const normalizedServiceArea = String(serviceArea || '').trim().toLowerCase();
  const hasSkillFilter = Boolean(normalizedSkill);
  const hasServiceAreaFilter = Boolean(normalizedServiceArea);

  const electricians = await prisma.electrician.findMany({
    where: {
      isVerified: true,
      isBlocked: false,
    },
    select: publicElectricianSelect,
    orderBy: {
      rating: 'desc',
    },
    take: 100,
  });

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
    ? withDistance
        .filter((electrician) => electrician.distanceKm === null || electrician.distanceKm <= radiusKm)
        .sort((a, b) => {
          if (a.distanceKm === null && b.distanceKm === null) {
            return Number(b.rating || 0) - Number(a.rating || 0);
          }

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

const updateProfile = asyncHandler(async (req, res) => {
  const allowedFields = ['fullName', 'phoneNumber', 'experienceYears', 'serviceArea', 'latitude', 'longitude', 'skills', 'profileImage', 'bio'];
  const updates = allowedFields.reduce((accumulator, key) => {
    if (req.body[key] !== undefined) {
      accumulator[key] = req.body[key];
    }

    return accumulator;
  }, {});

  if (updates.phoneNumber && updates.phoneNumber !== req.user.phoneNumber) {
    await ensurePhoneNumberIsAvailable(updates.phoneNumber, {
      role: ROLES.ELECTRICIAN,
      id: req.user.id,
    });
  }

  const updatedElectrician = await prisma.electrician.update({
    where: { id: req.user.id },
    data: updates,
    select: {
      id: true,
      fullName: true,
      email: true,
      phoneNumber: true,
      experienceYears: true,
      serviceArea: true,
      latitude: true,
      longitude: true,
      skills: true,
      rating: true,
      isVerified: true,
      isBlocked: true,
      profileImage: true,
      bio: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Electrician profile updated successfully.',
    data: updatedElectrician,
  });
});

const getMyReviews = asyncHandler(async (req, res) => {
  const reviews = await prisma.review.findMany({
    where: {
      electricianId: req.user.id,
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      appointment: true,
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

const createComplaint = asyncHandler(async (req, res) => {
  const { againstElectricianId, againstUserId, subject, description } = req.body;

  if (!againstElectricianId && !againstUserId) {
    throw new ApiError(400, 'A complaint must target either a user or an electrician.');
  }

  const complaint = await prisma.complaint.create({
    data: {
      filedByRole: ROLES.ELECTRICIAN,
      filedByElectricianId: req.user.id,
      againstRole: againstUserId ? ROLES.HOMEOWNER : ROLES.ELECTRICIAN,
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
  searchElectriciansPublic,
  updateProfile,
  getMyReviews,
  createComplaint,
};

export default {
  getProfile,
  searchElectriciansPublic,
  updateProfile,
  getMyReviews,
  createComplaint,
};
