const homeownerSelect = {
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
};

const electricianSelect = {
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
};

const adminSelect = {
  id: true,
  fullName: true,
  email: true,
  phoneNumber: true,
  isVerified: true,
  isBlocked: true,
  createdAt: true,
  updatedAt: true,
};

export {
  homeownerSelect,
  electricianSelect,
  adminSelect,
};

export default {
  homeownerSelect,
  electricianSelect,
  adminSelect,
};
