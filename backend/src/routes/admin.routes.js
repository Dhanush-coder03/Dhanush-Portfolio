// /api/admin: everything here requires a signed-in admin (JWT cookie).
import { Router } from 'express';
import { z } from 'zod';
import * as admin from '../controllers/admin.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { contentBody, objectId, validate, validateId } from '../middleware/validate.js';
import { requireFile, uploadImage, uploadPdf } from '../middleware/upload.js';
import { invalidateOnWrite } from '../utils/publicCache.js';

const router = Router();

router.use((_req, res, next) => {
  res.set('Cache-Control', 'no-store'); // admin data is never cached
  next();
});
router.use(requireAdmin);
router.use(invalidateOnWrite); // successful edits refresh the public site immediately

const reorderSchema = z.object({
  ids: z
    .array(objectId)
    .min(1)
    .max(500)
    .refine((ids) => new Set(ids).size === ids.length, 'Duplicate ids'),
});
const messagePatchSchema = z.object({ read: z.boolean() });

router.get('/stats', admin.stats);

router.get('/profile', admin.getProfile);
router.put('/profile', contentBody, admin.updateProfile);

router.post('/upload/image', uploadImage, requireFile, admin.uploadImage);
router.post('/upload/file', uploadPdf, requireFile, admin.uploadFile);

router.get('/messages', admin.listMessages);
router.patch('/messages/:id', validateId, validate(messagePatchSchema), admin.updateMessage);
router.delete('/messages/:id', validateId, admin.deleteMessage);

// Generic CRUD for episodes, education, experience, projects, achievements,
// certifications, skills, journey, top-picks
router.get('/:resource', admin.list);
router.post('/:resource', contentBody, admin.create);
router.patch('/:resource/reorder', validate(reorderSchema), admin.reorder);
router.put('/:resource/:id', validateId, contentBody, admin.update);
router.delete('/:resource/:id', validateId, admin.remove);

export default router;
