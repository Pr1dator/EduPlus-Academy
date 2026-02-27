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

export const deleteTest = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.placementTest.delete({
            where: { id: parseInt(id as string) }
        });
        res.status(200).json({ status: 'success', message: 'Test deleted successfully' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to delete test' });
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

export const updateQuestion = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { questionText, options, correctOption, order } = req.body;
        const question = await prisma.placementTestQuestion.update({
            where: { id: parseInt(id as string) },
            data: {
                questionText,
                options,
                correctOption,
                order: order !== undefined ? order : undefined
            }
        });
        res.status(200).json({ status: 'success', data: question });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to update question' });
    }
};

export const importQuestions = async (req: Request, res: Response) => {
    try {
        const { testId } = req.params;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ status: 'error', message: 'No file uploaded' });
        }

        // TODO: Future AI integration would process the file here.
        // For now, we just acknowledge receipt.
        console.log(`File received for test ${testId}: ${file.originalname}`);

        res.status(200).json({
            status: 'success',
            message: 'File uploaded successfully. AI processing will be integrated soon.',
            data: { filename: file.originalname, size: file.size }
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to import questions' });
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

export const getAvailability = async (req: Request, res: Response) => {
    try {
        const availability = await prisma.placementTest.findMany({
            where: { isPublished: true },
            select: { language: true }
        });

        const languages = availability.map(t => t.language);
        res.status(200).json({
            status: 'success',
            data: {
                FRENCH: languages.includes('FRENCH'),
                ENGLISH: languages.includes('ENGLISH'),
                ITALIAN: languages.includes('ITALIAN'),
                SPANISH: languages.includes('SPANISH'),
                GERMAN: languages.includes('GERMAN')
            }
        });
    } catch (error) {
        res.status(500).json({ status: 'error', message: 'Failed to check availability' });
    }
};

export const submitTest = async (req: Request, res: Response) => {
    try {
        const { testId, answers } = req.body; // answers: { questionId: selectedOptionIndex }
        const userId = (req as any).user.userId;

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
        if (percentage > 70) assignedLevel = 'ADVANCED';
        else if (percentage > 35) assignedLevel = 'INTERMEDIATE';

        // Store result
        const result = await prisma.languageTestResult.create({
            data: {
                userId,
                language: test.language,
                score,
                assignedLevel
            }
        });

        // Smart Check: Does the user have other language tests remaining?
        const userWithSubs = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                subscriptions: {
                    where: { status: 'ACTIVE' },
                    include: { pack: true }
                },
                testResults: true
            }
        });

        if (userWithSubs) {
            const requiredLanguages = userWithSubs.subscriptions
                .filter(sub => {
                    const cat = sub.pack?.category?.toLowerCase();
                    return cat === 'language' || cat === 'langues' || cat === 'langue';
                })
                .map(sub => {
                    const name = (sub.pack?.name || '').toLowerCase();
                    if (name.includes('anglais') || name.includes('english')) return 'ENGLISH';
                    if (name.includes('français') || name.includes('french')) return 'FRENCH';
                    if (name.includes('italien') || name.includes('italian')) return 'ITALIAN';
                    if (name.includes('espagnol') || name.includes('spanish')) return 'SPANISH';
                    if (name.includes('allemand') || name.includes('german')) return 'GERMAN';
                    return null;
                })
                .filter((l): l is 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN' => l !== null);

            const uniqueRequired = Array.from(new Set(requiredLanguages));
            const completedLanguages = userWithSubs.testResults.map(r => r.language);

            const allPassed = uniqueRequired.every(lang => completedLanguages.includes(lang));

            if (allPassed) {
                await prisma.user.update({
                    where: { id: userId },
                    data: { hasPassedPlacementTest: true }
                });
            }
        }

        res.status(201).json({
            status: 'success',
            data: {
                score,
                totalQuestions: test.questions.length,
                percentage: Math.round(percentage),
                assignedLevel
            }
        });
    } catch (error) {
        console.error('Submit test error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit test' });
    }
};
