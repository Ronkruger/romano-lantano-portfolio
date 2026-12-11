import { Router } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import { env } from '../config/env.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadToCloudinary } from '../utils/cloudinary.js';
import { InvalidImageError, toOptimizedWebp } from '../utils/images.js';

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_request, file, callback) => {
    if (!allowedImageTypes.includes(file.mimetype)) {
      callback(new InvalidImageError());
      return;
    }

    callback(null, true);
  },
});

export const uploadsRouter = Router();

uploadsRouter.post('/', requireAdmin, upload.single('image'), async (request, response, next) => {
  try {
    if (!request.file) {
      response.status(400).json({ message: 'Choose an image to upload.' });
      return;
    }

    const optimizedImageBuffer = await toOptimizedWebp(request.file.buffer);
    const result = await uploadToCloudinary(optimizedImageBuffer, env.cloudinaryProjectsFolder, 'image');

    response.status(201).json({ imageUrl: result.secure_url, imagePublicId: result.public_id });
  } catch (error) {
    next(error);
  }
});

// Public contact-form attachments: images only, re-encoded server-side so nothing but a clean WebP is stored.
const attachmentTypes = ['image/jpeg', 'image/png', 'image/webp'];

export const attachmentsRouter = Router();
attachmentsRouter.post(
  '/',
  rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 3,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many attachments. Please try again later.' },
  }),
  multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } }).single('file'),
  async (request, response, next) => {
    try {
      const file = request.file;
      if (!file) {
        response.status(400).json({ message: 'Choose an attachment.' });
        return;
      }
      if (!attachmentTypes.includes(file.mimetype)) {
        response.status(400).json({ message: 'Only JPEG, PNG, and WebP images are allowed.' });
        return;
      }
      const body = await toOptimizedWebp(file.buffer);
      const result = await uploadToCloudinary(body, env.cloudinaryAttachmentsFolder, 'image');
      response.status(201).json({ url: result.secure_url });
    } catch (error) {
      next(error);
    }
  },
);
