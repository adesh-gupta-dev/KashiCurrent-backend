const defaults = {
  NODE_ENV: 'test',
  PORT: '5050',
  DATABASE_URL: 'postgresql://test:test@localhost:5432/kashicurrent_test?schema=public',
  JWT_SECRET: 'test_jwt_secret_for_automated_tests',
  JWT_EXPIRES_IN: '1h',
  EMAIL_VERIFICATION_SECRET: 'test_email_verification_secret_for_automated_tests',
  EMAIL_VERIFICATION_EXPIRES_IN: '1h',
  OTP_EXPIRES_MINUTES: '10',
  CLIENT_URL: 'http://localhost:3000',
  API_BASE_URL: 'http://localhost:5050',
  CORS_ORIGIN: 'http://localhost:3000',
  COOKIE_SECURE: 'false',
};

for (const [key, value] of Object.entries(defaults)) {
  if (!process.env[key]) {
    process.env[key] = value;
  }
}
