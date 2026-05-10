import prisma from '../config/prisma.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ROLES } from '../constants/roles.js';

function notificationWhereByRole(role, userId) {
  if (role === ROLES.HOMEOWNER) {
    return { userId };
  }

  if (role === ROLES.ELECTRICIAN) {
    return { electricianId: userId };
  }

  return { adminId: userId };
}

const getMyNotifications = asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: notificationWhereByRole(req.user.role, req.user.id),
    orderBy: {
      createdAt: 'desc',
    },
  });

  res.status(200).json({
    success: true,
    data: notifications,
  });
});

const markNotificationAsRead = asyncHandler(async (req, res) => {
  const notification = await prisma.notification.findUnique({
    where: { id: req.params.id },
  });

  if (!notification) {
    throw new ApiError(404, 'Notification not found.');
  }

  const whereClause = notificationWhereByRole(req.user.role, req.user.id);
  const isOwner = Object.entries(whereClause).every(([key, value]) => notification[key] === value);

  if (!isOwner) {
    throw new ApiError(403, 'You are not authorized to update this notification.');
  }

  const updatedNotification = await prisma.notification.update({
    where: { id: req.params.id },
    data: {
      isRead: true,
    },
  });

  res.status(200).json({
    success: true,
    message: 'Notification marked as read.',
    data: updatedNotification,
  });
});

export {
  getMyNotifications,
  markNotificationAsRead,
};

export default {
  getMyNotifications,
  markNotificationAsRead,
};

