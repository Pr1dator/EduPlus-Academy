import { Request, Response } from 'express';
import prisma from '../lib/prisma';

export const getTests = async (req: Request, res: Response) => {
    try {
        const tests = await prisma.placementTest.findMany({
            include: { _count: { select: { questions: true } } }
        });
        res.status(200).json({ status: 'success', data: tests });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch tests' });
    }
};

export const getTestById = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const test = await prisma.placementTest.findUnique({
            where: { id: parseInt(id as string) },
            include: { questions: { orderBy: { order: 'asc' } } }
        });
        if (!test) return res.status(404).json({ status: 'error', message: 'Test not found' });
        res.status(200).json({ status: 'success', data: test });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch test' });
    }
};

export const createTest = async (req: Request, res: Response) => {
    try {
        const { title, language } = req.body;
        const test = await prisma.placementTest.create({
            data: { title, language }
        });
        res.status(201).json({ status: 'success', data: test });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to create test' });
    }
};

export const updateTest = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { title, language, isPublished } = req.body;
        const test = await prisma.placementTest.update({
            where: { id: parseInt(id as string) },
            data: { title, language, isPublished }
        });
        res.status(200).json({ status: 'success', data: test });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update test' });
    }
};

export const addQuestion = async (req: Request, res: Response) => {
    try {
        const { testId } = req.params;
        const { questionText, options, correctOption, order } = req.body;
        const question = await prisma.placementTestQuestion.create({
            data: {
                testId: parseInt(testId as string),
                questionText,
                options,
                correctOption,
                order: order || 0
            }
        });
        res.status(201).json({ status: 'success', data: question });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to add question' });
    }
};

export const deleteQuestion = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.placementTestQuestion.delete({ where: { id: parseInt(id as string) } });
        res.status(200).json({ status: 'success', message: 'Question deleted' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to delete question' });
    }
};

export const getActiveTest = async (req: Request, res: Response) => {
    try {
        const { language } = req.query;
        const test = await prisma.placementTest.findFirst({
            where: {
                isPublished: true,
                language: (language as string) || 'FRENCH'
            },
            include: { questions: { orderBy: { order: 'asc' } } }
        });

        if (!test) return res.status(200).json({ status: 'success', data: null });

        res.status(200).json({ status: 'success', data: test });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to fetch active test' });
    }
};

export const submitTest = async (req: Request, res: Response) => {
    try {
        const { testId, answers } = req.body; // answers: { questionId: selectedOptionIndex }
        const userId = (req as any).user.id;

        const test = await prisma.placementTest.findUnique({
            where: { id: testId },
            include: { questions: true }
        });

        if (!test) return res.status(404).json({ status: 'error', message: 'Test not found' });

        let score = 0;
        test.questions.forEach(q => {
            if (answers[q.id] === q.correctOption) {
                score++;
            }
        });

        const percentage = (score / test.questions.length) * 100;
        let assignedLevel = 'BEGINNER';
        if (percentage >= 80) assignedLevel = 'ADVANCED';
        else if (percentage >= 50) assignedLevel = 'INTERMEDIATE';

        // Update user's language level
        await prisma.user.update({
            where: { id: userId },
            data: {
                languageLevel: assignedLevel as any,
                // Don't auto-verify yet if that's a separate step, 
                // but usually the test is part of the verification flow.
            }
        });

        // Store result
        const result = await prisma.languageTestResult.create({
            data: {
                userId,
                language: test.language,
                score,
                assignedLevel
            }
        });

        res.status(201).json({ status: 'success', data: { score, percentage, assignedLevel } });
    } catch (error) {
        console.error('Submit test error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit test' });
    }
};
