// Public, read-only API. Lightly cached: the server keeps results in memory
// (cleared on every admin write) and browsers revalidate each time with the
// ETag (a cheap 304 when nothing changed), so admin edits show up immediately.
import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getAll, getProfile, getResource, postContact } from '../controllers/public.controller.js';
import { dbState } from '../config/db.js';
import { validate } from '../middleware/validate.js';

const router = Router();

// Contact form: 5 messages per hour per IP, validated, honeypot `website`
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many messages. Please try again in an hour.' },
});
const contactSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email').max(200),
  phone: z.string().trim().min(5, 'Phone number is required').max(30),
  message: z.string().trim().min(10, 'About must be at least 10 characters').max(5000),
  website: z.string().max(200).optional().default(''), // honeypot
});
router.post('/contact', contactLimiter, validate(contactSchema), postContact);

const lightCache = (_req, res, next) => {
  res.set('Cache-Control', 'public, no-cache');
  next();
};

router.get('/health', (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ ok: true, db: dbState(), time: new Date().toISOString() });
});

router.get('/all', lightCache, getAll);
router.get('/profile', lightCache, getProfile);
router.get('/:resource', lightCache, getResource);

export default router;
