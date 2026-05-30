import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getPacks = async (req: Request, res: Response) => {
    try {
        const { levelId, category } = req.query;

        const where: any = {};

        if (levelId) {
            const level = await prisma.level.findUnique({
                where: { id: parseInt(levelId as string) }
            });
            if (level) {
                // Bac Français : filière lettres (matières dédiées), pas les packs du Bac sciences
                if (level.name === 'Bac Français') {
                    where.OR = [
                        { category: 'BAC_FRANÇAIS' },
                        { category: 'Language' }
                    ];
                } else if (level.category === 'SECOND') {
                    where.OR = [
                        { category: 'SECOND' },
                        { category: 'Language' }
                    ];
                } else {
                    where.OR = [
                        { category: level.category },
                        { category: 'Language' }
                    ];
                }
            }
        } else if (category) {
            where.category = category as string;
        }

        const packs = await prisma.pack.findMany({
            where
        });
        res.status(200).json({ status: 'success', data: packs });
    } catch (error) {
        console.error('Get packs error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch packs' });
    }
};

export const getPackById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const pack = await prisma.pack.findUnique({
            where: { id: parseInt(id as string) }
        });

        if (!pack) {
            return res.status(404).json({ status: 'error', message: 'Pack not found' });
        }

        res.status(200).json({ status: 'success', data: pack });
    } catch (error) {
        console.error('Get pack by id error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch pack' });
    }
};

export const createPack = async (req: Request, res: Response) => {
    try {
        const { name, description, category, durationMonths, price, originalPrice, icon } = req.body;
        if (!name || !category) {
            return res.status(400).json({ status: 'error', message: 'Nom et catégorie requis' });
        }
        const newPack = await prisma.pack.create({
            data: { 
                name, 
                description, 
                category, 
                durationMonths: durationMonths || 1, 
                price: price || 150.0, 
                originalPrice: originalPrice ? parseFloat(originalPrice) : null,
                icon 
            }
        });
        res.status(201).json({ status: 'success', data: newPack });
    } catch (error) {
        console.error('Create Pack error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création du pack' });
    }
};

export const updatePack = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description, category, durationMonths, price, originalPrice, icon } = req.body;
        const updatedPack = await prisma.pack.update({
            where: { id: parseInt(id as string) },
            data: { 
                name, 
                description, 
                category, 
                durationMonths: durationMonths !== undefined ? parseInt(durationMonths as string) : undefined, 
                price: price !== undefined ? parseFloat(price as string) : undefined,
                originalPrice: originalPrice !== undefined ? (originalPrice ? parseFloat(originalPrice) : null) : undefined,
                icon 
            }
        });
        res.status(200).json({ status: 'success', data: updatedPack });
    } catch (error) {
        console.error('Update Pack error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la mise à jour du pack' });
    }
};

export const deletePack = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const pack = await prisma.pack.findUnique({
            where: { id: parseInt(id as string) },
            include: { subscriptions: true }
        });
        if (!pack) return res.status(404).json({ status: 'error', message: 'Pack non trouvé' });
        
        if (pack.subscriptions.length > 0) {
            return res.status(400).json({ status: 'error', message: 'Impossible de supprimer un pack ayant des abonnements liés.' });
        }
        
        await prisma.pack.delete({ where: { id: parseInt(id as string) } });
        res.status(200).json({ status: 'success', message: 'Pack supprimé avec succès' });
    } catch (error) {
        console.error('Delete Pack error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la suppression du pack' });
    }
};
