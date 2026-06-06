import { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { uploadToCloudinary } from '../lib/cloudinary';

const PDF_UPLOAD_DIR = path.join(__dirname, '../../uploads/documents');

if (!fs.existsSync(PDF_UPLOAD_DIR)) {
    fs.mkdirSync(PDF_UPLOAD_DIR, { recursive: true });
}

export const uploadImage = async (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ status: 'error', message: 'Aucun fichier téléchargé' });
    }

    try {
        const mimetype = req.file.mimetype || '';

        // PDFs stay local — Cloudinary doesn't serve them reliably
        if (mimetype === 'application/pdf') {
            const filename = path.basename(req.file.path);
            const destPath = path.join(PDF_UPLOAD_DIR, filename);
            fs.renameSync(req.file.path, destPath);

            const baseUrl = `${req.protocol}://${req.get('host')}`;
            const localUrl = `${baseUrl}/uploads/documents/${filename}`;

            return res.status(200).json({
                status: 'success',
                data: { url: localUrl }
            });
        }

        // All other file types go to Cloudinary
        let folder = 'eduplus/general';
        if (mimetype.startsWith('image/')) folder = 'eduplus/images';
        else if (mimetype.startsWith('video/')) folder = 'eduplus/videos';
        else if (mimetype.startsWith('audio/')) folder = 'eduplus/audio';

        const cloudinaryUrl = await uploadToCloudinary(req.file.path, {
            folder,
            resourceType: 'auto'
        });

        res.status(200).json({
            status: 'success',
            data: { url: cloudinaryUrl }
        });
    } catch (error: any) {
        console.error('Upload error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Erreur lors du téléversement: ' + (error.message || error)
        });
    }
};
