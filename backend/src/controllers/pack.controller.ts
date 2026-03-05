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
                where.OR = [
                    { category: level.category },
                    { category: 'Language' }
                ];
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
