import test from 'node:test';
import assert from 'node:assert/strict';

import { notificationEmailTemplate, otpEmailTemplate, verificationEmailTemplate } from '../server/emails/templates.js';
import { haversineDistanceKm } from '../server/utils/distance.js';
import { generateOtp } from '../server/utils/otp.js';

test('haversineDistanceKm returns zero for identical coordinates', () => {
  assert.equal(haversineDistanceKm(25.2861, 83.0032, 25.2861, 83.0032), 0);
});

test('haversineDistanceKm is symmetrical for two locations', () => {
  const aToB = haversineDistanceKm(25.2861, 83.0032, 25.3176, 82.9739);
  const bToA = haversineDistanceKm(25.3176, 82.9739, 25.2861, 83.0032);

  assert.ok(aToB > 0);
  assert.ok(Math.abs(aToB - bToA) < 0.000001);
});

test('generateOtp returns a numeric code with the requested length', () => {
  const otp = generateOtp(6);

  assert.match(otp, /^\d{6}$/);
});

test('verificationEmailTemplate includes the verification link in text and html', () => {
  const verificationUrl = 'http://localhost:5000/api/auth/verify-email?token=test-token';
  const email = verificationEmailTemplate({
    name: 'Aadesh',
    verificationUrl,
  });

  assert.equal(email.subject, 'Verify your KashiCurrent account');
  assert.match(email.text, /test-token/);
  assert.match(email.html, /Verify Email/);
  assert.match(email.html, /test-token/);
});

test('otpEmailTemplate includes the otp in text and html', () => {
  const email = otpEmailTemplate({
    name: 'Aadesh',
    otp: '123456',
  });

  assert.equal(email.subject, 'KashiCurrent password reset OTP');
  assert.match(email.text, /123456/);
  assert.match(email.html, /123456/);
});

test('notificationEmailTemplate preserves the provided title and message', () => {
  const email = notificationEmailTemplate({
    title: 'Appointment update',
    message: 'Your appointment is confirmed.',
  });

  assert.equal(email.subject, 'Appointment update');
  assert.equal(email.text, 'Your appointment is confirmed.');
  assert.match(email.html, /Appointment update/);
  assert.match(email.html, /Your appointment is confirmed\./);
});
