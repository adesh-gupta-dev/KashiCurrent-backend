import prisma from '../config/prisma.js';
import asyncHandler from '../utils/asyncHandler.js';

const getUsers = asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({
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
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    data: users,
  });
});

const updateUserBlockStatus = asyncHandler(async (req, res) => {
  const user = await prisma.user.update({
    where: { id: req.params.id },
    data: {
      isBlocked: req.body.isBlocked,
    },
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
    message: 'User status updated successfully.',
    data: user,
  });
});

const getElectricians = asyncHandler(async (req, res) => {
  const electricians = await prisma.electrician.findMany({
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
      availabilitySlots: true,
      reviews: {
        select: {
          id: true,
          rating: true,
          comment: true,
          createdAt: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    data: electricians,
  });
});

const updateElectricianBlockStatus = asyncHandler(async (req, res) => {
  const electrician = await prisma.electrician.update({
    where: { id: req.params.id },
    data: {
      isBlocked: req.body.isBlocked,
    },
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
    message: 'Electrician block status updated successfully.',
    data: electrician,
  });
});

const updateElectricianVerification = asyncHandler(async (req, res) => {
  const electrician = await prisma.electrician.update({
    where: { id: req.params.id },
    data: {
      isVerified: req.body.isVerified,
    },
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
    message: 'Electrician verification status updated successfully.',
    data: electrician,
  });
});

const getAppointments = asyncHandler(async (req, res) => {
  const appointments = await prisma.appointment.findMany({
    where: {
      ...(req.query.status ? { status: req.query.status } : {}),
    },
    include: {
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
          rating: true,
          skills: true,
        },
      },
      review: true,
    },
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

const getComplaints = asyncHandler(async (req, res) => {
  const complaints = await prisma.complaint.findMany({
    include: {
      filedByUser: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      filedByElectrician: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      againstUser: {
        select: {
          id: true,
          fullName: true,
          email: true,
        },
      },
      againstElectrician: {
        select: {
          id: true,
          fullName: true,
          email: true,
          serviceArea: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    data: complaints,
  });
});

const updateComplaintStatus = asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.update({
    where: { id: req.params.id },
    data: {
      status: req.body.status,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Complaint status updated successfully.',
    data: complaint,
  });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const from = req.query.from ? new Date(req.query.from) : null;
  const to = req.query.to ? new Date(req.query.to) : null;

  const appointmentDateFilter = from || to
    ? {
      appointmentDate: {
        ...(from ? { gte: from } : {}),
        ...(to ? { lte: to } : {}),
      },
    }
    : {};

  const [totalUsers, totalElectricians, totalAppointments, pendingAppointments, completedAppointments, complaintsOpen, topRatedElectricians] = await Promise.all([
    prisma.user.count(),
    prisma.electrician.count(),
    prisma.appointment.count({ where: appointmentDateFilter }),
    prisma.appointment.count({
      where: {
        ...appointmentDateFilter,
        status: 'PENDING',
      },
    }),
    prisma.appointment.count({
      where: {
        ...appointmentDateFilter,
        status: 'COMPLETED',
      },
    }),
    prisma.complaint.count({
      where: {
        status: 'OPEN',
      },
    }),
    prisma.electrician.findMany({
      take: 5,
      where: {
        isBlocked: false,
      },
      orderBy: {
        rating: 'desc',
      },
      select: {
        id: true,
        fullName: true,
        rating: true,
        serviceArea: true,
      },
    }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalElectricians,
      totalAppointments,
      pendingAppointments,
      completedAppointments,
      complaintsOpen,
      topRatedElectricians,
    },
  });
});

export {
  getUsers,
  updateUserBlockStatus,
  getElectricians,
  updateElectricianBlockStatus,
  updateElectricianVerification,
  getAppointments,
  getComplaints,
  updateComplaintStatus,
  getAnalytics,
};

export default {
  getUsers,
  updateUserBlockStatus,
  getElectricians,
  updateElectricianBlockStatus,
  updateElectricianVerification,
  getAppointments,
  getComplaints,
  updateComplaintStatus,
  getAnalytics,
};
