import bcrypt from 'bcrypt';

import { PrismaClient, AppointmentStatus, AvailabilityDay, ComplaintStatus, NotificationType, Role } from '@prisma/client';
import { seedData } from '../server/database/seedData.js';

const prisma = new PrismaClient();

async function main() {
  await prisma.review.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.availabilitySlot.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.passwordResetOtp.deleteMany();
  await prisma.complaint.deleteMany();
  await prisma.user.deleteMany();
  await prisma.electrician.deleteMany();
  await prisma.admin.deleteMany();

  const hashedPassword = await bcrypt.hash(seedData.defaultPassword, 12);

  const admin = await prisma.admin.create({
    data: {
      fullName: "System Admin",
      email: "admin@kashicurrent.com",
      phoneNumber: "+919999999999",
      password: hashedPassword,
      isVerified: true,
    },
  });

  const homeowner = await prisma.user.create({
    data: {
      fullName: "Ananya Sharma",
      email: "ananya@example.com",
      phoneNumber: "+919876543210",
      password: hashedPassword,
      address: "Lanka, Varanasi",
      latitude: 25.26772,
      longitude: 82.99128,
      isVerified: true,
    },
  });

  const electricianOne = await prisma.electrician.create({
    data: {
      fullName: "Ravi Patel",
      email: "ravi@example.com",
      phoneNumber: "+918888888888",
      password: hashedPassword,
      experienceYears: 8,
      serviceArea: "Varanasi South",
      latitude: 25.28201,
      longitude: 82.97244,
      skills: ["Wiring", "Fan Installation", "Inverter Support"],
      rating: 4.7,
      isVerified: true,
      bio: "Residential electrician focused on fast home repair visits.",
      profileImage: "https://images.example.com/ravi.png",
    },
  });

  const electricianTwo = await prisma.electrician.create({
    data: {
      fullName: "Saurabh Singh",
      email: "saurabh@example.com",
      phoneNumber: "+917777777777",
      password: hashedPassword,
      experienceYears: 5,
      serviceArea: "Varanasi Central",
      latitude: 25.31764,
      longitude: 82.97391,
      skills: ["Switchboard Repair", "Lighting", "MCB Replacement"],
      rating: 4.4,
      isVerified: true,
      bio: "Handles lighting upgrades and electrical fault diagnostics.",
      profileImage: "https://images.example.com/saurabh.png",
    },
  });

  await prisma.availabilitySlot.createMany({
    data: [
      {
        electricianId: electricianOne.id,
        dayOfWeek: AvailabilityDay.MONDAY,
        startTime: "09:00",
        endTime: "18:00",
      },
      {
        electricianId: electricianOne.id,
        dayOfWeek: AvailabilityDay.TUESDAY,
        startTime: "09:00",
        endTime: "18:00",
      },
      {
        electricianId: electricianOne.id,
        dayOfWeek: AvailabilityDay.WEDNESDAY,
        startTime: "09:00",
        endTime: "18:00",
      },
      {
        electricianId: electricianOne.id,
        dayOfWeek: AvailabilityDay.THURSDAY,
        startTime: "09:00",
        endTime: "18:00",
      },
      {
        electricianId: electricianOne.id,
        dayOfWeek: AvailabilityDay.FRIDAY,
        startTime: "09:00",
        endTime: "18:00",
      },
      {
        electricianId: electricianTwo.id,
        dayOfWeek: AvailabilityDay.MONDAY,
        startTime: "10:00",
        endTime: "17:00",
      },
      {
        electricianId: electricianTwo.id,
        dayOfWeek: AvailabilityDay.SATURDAY,
        startTime: "10:00",
        endTime: "14:00",
      },
    ],
  });

  const appointment = await prisma.appointment.create({
    data: {
      userId: homeowner.id,
      electricianId: electricianOne.id,
      appointmentDate: new Date("2026-05-20"),
      appointmentTime: "11:00",
      serviceType: "Fan Installation",
      issueDescription: "Need a new ceiling fan installed in the bedroom.",
      appointmentAddress: "Lanka, Varanasi",
      status: AppointmentStatus.COMPLETED,
    },
  });

  await prisma.review.create({
    data: {
      userId: homeowner.id,
      electricianId: electricianOne.id,
      appointmentId: appointment.id,
      rating: 5,
      comment: "Reached on time and completed the work neatly.",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        title: "Welcome to KashiCurrent",
        message: "Your account is ready. Start booking nearby electricians.",
        type: NotificationType.ACCOUNT,
        userId: homeowner.id,
      },
      {
        title: "Appointment completed",
        message: "Your appointment has been marked as completed.",
        type: NotificationType.APPOINTMENT,
        userId: homeowner.id,
      },
      {
        title: "New review received",
        message: "You have received a 5-star review from Ananya Sharma.",
        type: NotificationType.REVIEW,
        electricianId: electricianOne.id,
      },
      {
        title: "Seed admin ready",
        message: "Use admin@kashicurrent.com to access the admin panel.",
        type: NotificationType.SYSTEM,
        adminId: admin.id,
      },
    ],
  });

  await prisma.complaint.create({
    data: {
      filedByRole: Role.HOMEOWNER,
      filedByUserId: homeowner.id,
      againstRole: Role.ELECTRICIAN,
      againstElectricianId: electricianTwo.id,
      subject: "Delayed response",
      description:
        "The electrician did not respond to the appointment request for over 24 hours.",
      status: ComplaintStatus.OPEN,
    },
  });

  console.log("Seed data created successfully.");
  console.log(
    "Default password for all seed accounts:",
    seedData.defaultPassword,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
