import fs from 'fs';
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import { uploadImage } from '../controllers/upload.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

// Ensure temporary uploads directory exists
const uploadDir = 'uploads/tmp/';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage,
    limits: { fileSize: 100 * 1024 * 1024 }, // Cap upload size to reduce abuse risk
    fileFilter: (req, file, cb) => {
        const allowedExtensions = new Set(['.jpeg', '.jpg', '.png', '.webp', '.pdf', '.mp4', '.webm', '.ogg', '.mp3', '.wav', '.mpeg', '.m4a', '.aac']);
        const allowedMimeTypes = new Set([
            'image/jpeg',
            'image/png',
            'image/webp',
            'application/pdf',
            'video/mp4',
            'video/webm',
            'video/ogg',
            'audio/mpeg',
            'audio/mp3',
            'audio/wav',
            'audio/x-wav',
            'audio/webm',
            'audio/ogg',
            'audio/mp4',
            'audio/aac',
            'audio/x-m4a'
        ]);
        const extname = path.extname(file.originalname).toLowerCase();

        if (allowedExtensions.has(extname) && allowedMimeTypes.has(file.mimetype)) {
            return cb(null, true);
        }
        cb(new Error('Seuls les fichiers images, PDF, Vidéo (mp4, webm, ogg) et Audio (mp3, wav, mpeg, m4a, webm) sont autorisés'));
    }
});

router.post('/', authMiddleware, upload.single('file'), uploadImage);
router.post('/image', authMiddleware, upload.single('image'), uploadImage);

export default router;
