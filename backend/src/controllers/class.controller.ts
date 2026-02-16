import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const createClass = async (req: Request, res: Response) => {
    try {
        const { name, level, specialty, languageLevel } = req.body;

        if (!name || !level) {
            return res.status(400).json({ status: 'error', message: 'Le nom et le niveau sont requis' });
        }

        const existingClass = await prisma.class.findUnique({
            where: { name },
        });

        if (existingClass) {
            return res.status(400).json({ status: 'error', message: 'Classe déjà existante' });
        }

        const newClass = await prisma.class.create({
            data: {
                name,
                level,
                specialty: specialty || 'GENERAL',
                languageLevel: languageLevel || null,
            },
        });

        res.status(201).json({
            status: 'success',
            message: 'Classe créée avec succès',
            data: newClass,
        });
    } catch (error) {
        console.error('Create Class error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création de la classe. Vérifiez les valeurs des enums.' });
    }
};

export const getAllClasses = async (req: Request, res: Response) => {
    try {
        const classes = await prisma.class.findMany({
            include: {
                _count: {
                    select: { students: true }
                }
            }
        });
        res.status(200).json({ status: 'success', data: classes });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Impossible de récupérer les classes' });
    }
};

export const getClassById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const parsedId = parseInt(id as string);

        if (isNaN(parsedId)) {
            return res.status(400).json({ status: 'error', message: 'ID de classe invalide' });
        }

        const classData = await prisma.class.findUnique({
            where: { id: parsedId },
            include: {
                students: {
                    select: { id: true, fullName: true, email: true }
                },
                courses: true,
            }
        });

        if (!classData) {
            return res.status(404).json({ status: 'error', message: 'Classe non trouvée' });
        }

        res.status(200).json({ status: 'success', data: classData });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Erreur lors de la récupération de la classe' });
    }
};
