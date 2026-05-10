import app from '../server/app.js';

// Vercel Serverless Function entrypoint.
// We mount the existing Express app without calling app.listen().
export default function handler(req, res) {
  return app(req, res);
}

