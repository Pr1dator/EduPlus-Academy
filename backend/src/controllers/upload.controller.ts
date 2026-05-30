import { Request, Response } from 'express';
import { uploadToCloudinary } from '../lib/cloudinary';

export const uploadImage = async (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ status: 'error', message: 'Aucun fichier téléchargé' });
    }

    try {
        // Determine Cloudinary folder based on file type
        let folder = 'eduplus/general';
        const mimetype = req.file.mimetype || '';
        
        if (mimetype.startsWith('image/')) {
            folder = 'eduplus/images';
        } else if (mimetype.startsWith('video/')) {
            folder = 'eduplus/videos';
        } else if (mimetype.startsWith('audio/')) {
            folder = 'eduplus/audio';
        } else if (mimetype === 'application/pdf') {
            folder = 'eduplus/documents';
        }

        // Upload to Cloudinary (this helper automatically deletes the temp file on completion)
        const cloudinaryUrl = await uploadToCloudinary(req.file.path, {
            folder,
            resourceType: 'auto'
        });

        res.status(200).json({
            status: 'success',
            data: {
                url: cloudinaryUrl
            }
        });
    } catch (error: any) {
        console.error('Cloudinary upload error:', error);
        res.status(500).json({
            status: 'error',
            message: 'Erreur lors du téléversement vers le serveur cloud: ' + (error.message || error)
        });
    }
};
