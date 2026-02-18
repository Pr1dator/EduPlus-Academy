import { Request, Response } from 'express';

export const uploadImage = (req: Request, res: Response) => {
    if (!req.file) {
        return res.status(400).json({ status: 'error', message: 'Aucun fichier téléchargé' });
    }

    // Return the relative path to be stored in the DB
    const filePath = `/uploads/${req.file.filename}`;
    res.status(200).json({
        status: 'success',
        data: {
            url: filePath
        }
    });
};
