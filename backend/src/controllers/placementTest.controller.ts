import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { createIndividualGroup, getAvailableGroup, userHasIndividualSubscriptionForPack } from '../lib/groupAssignment';
import { isLanguageCategory, LANGUAGE_CATEGORIES, packNameToLanguageCode, languageCodeToLevelPrefix, languageLevelOrder } from '../lib/categoryUtils';
import { extractTextFromPdf, generatePlacementQuestions } from '../lib/aiService';
import { generateSubmissionPdf } from '../lib/pdfGenerator';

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
        const { questionText, questionType, options, correctOption, order } = req.body;
        const question = await prisma.placementTestQuestion.create({
            data: {
                testId: parseInt(testId as string),
                questionText,
                questionType: questionType || 'QCM',
                options: questionType === 'OPEN_ENDED' ? [] : options,
                correctOption: questionType === 'OPEN_ENDED' ? 0 : correctOption,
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
        const { questionText, questionType, options, correctOption, order } = req.body;
        const question = await prisma.placementTestQuestion.update({
            where: { id: parseInt(id as string) },
            data: {
                questionText,
                questionType: questionType || undefined,
                options: questionType === 'OPEN_ENDED' ? [] : options,
                correctOption: questionType === 'OPEN_ENDED' ? 0 : correctOption,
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
        const parsedTestId = parseInt(testId as string);
        const level = String(req.body.level || 'A1');
        const numberOfQuestions = Math.min(Math.max(parseInt(String(req.body.numberOfQuestions || '10'), 10) || 10, 1), 40);

        const test = await prisma.placementTest.findUnique({
            where: { id: parsedTestId },
            select: { id: true, language: true }
        });

        if (!test) {
            return res.status(404).json({ status: 'error', message: 'Test not found' });
        }

        let sourceText: string | undefined;
        if (file) {
            const ext = file.originalname.toLowerCase();
            if (!ext.endsWith('.pdf')) {
                return res.status(400).json({ status: 'error', message: 'Only PDF is supported for AI import right now' });
            }
            sourceText = await extractTextFromPdf(file.path);
            if (!sourceText || sourceText.trim().length < 50) {
                return res.status(400).json({ status: 'error', message: 'PDF does not contain enough usable text' });
            }
        }

        const generatedQuestions = await generatePlacementQuestions({
            language: test.language,
            level,
            numberOfQuestions,
            sourceText
        });

        const existingCount = await prisma.placementTestQuestion.count({
            where: { testId: parsedTestId }
        });

        const created = await Promise.all(
            generatedQuestions.map((q, idx) =>
                prisma.placementTestQuestion.create({
                    data: {
                        testId: parsedTestId,
                        questionText: q.questionText,
                        questionType: q.questionType || 'QCM',
                        options: q.questionType === 'OPEN_ENDED' ? [] : q.options,
                        correctOption: q.questionType === 'OPEN_ENDED' ? 0 : q.correctOption,
                        order: existingCount + idx + 1
                    }
                })
            )
        );

        res.status(200).json({
            status: 'success',
            message: `${created.length} questions générées avec IA`,
            data: created
        });
    } catch (error) {
        console.error('Import questions error:', error);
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
        const { testId, answers } = req.body;
        const userId = (req as any).user.userId;

        const test = await prisma.placementTest.findUnique({
            where: { id: testId },
            include: { questions: { orderBy: { order: 'asc' } } }
        });

        if (!test) return res.status(404).json({ status: 'error', message: 'Test not found' });

        // Auto-score QCM questions only
        const qcmQuestions = test.questions.filter(q => q.questionType === 'QCM');
        const openEndedQuestions = test.questions.filter(q => q.questionType === 'OPEN_ENDED');
        let qcmScore = 0;
        qcmQuestions.forEach(q => {
            if (answers[q.id] === q.correctOption) qcmScore++;
        });

        const hasOpenEnded = openEndedQuestions.length > 0;
        const qcmPercentage = qcmQuestions.length > 0 ? (qcmScore / qcmQuestions.length) * 100 : 0;

        // Get student info for PDF
        const student = await prisma.user.findUnique({
            where: { id: userId },
            select: { fullName: true, email: true },
        });

        // Generate PDF
        let pdfUrl: string | null = null;
        try {
            pdfUrl = await generateSubmissionPdf({
                title: test.title,
                studentName: student?.fullName || 'Étudiant',
                studentEmail: student?.email || '',
                testType: 'PLACEMENT',
                language: test.language,
                questions: test.questions.map(q => ({
                    id: q.id,
                    questionText: q.questionText,
                    questionType: q.questionType as 'QCM' | 'OPEN_ENDED',
                    options: q.options,
                    correctOption: q.correctOption,
                    order: q.order,
                })),
                answers,
                qcmScore,
                totalQcmQuestions: qcmQuestions.length,
                date: new Date(),
            });
        } catch (pdfErr) {
            console.error('PDF generation failed (non-blocking):', pdfErr);
        }

        if (hasOpenEnded) {
            // PENDING_REVIEW: Don't auto-assign level yet
            const result = await prisma.languageTestResult.create({
                data: {
                    userId,
                    language: test.language,
                    score: Math.round(qcmPercentage),
                    assignedLevel: null,
                    status: 'PENDING_REVIEW',
                    answers: JSON.stringify(answers),
                    pdfUrl,
                }
            });

            return res.status(201).json({
                status: 'success',
                data: {
                    score: qcmScore,
                    totalQuestions: test.questions.length,
                    qcmQuestions: qcmQuestions.length,
                    openEndedQuestions: openEndedQuestions.length,
                    percentage: Math.round(qcmPercentage),
                    assignedLevel: null,
                    reviewStatus: 'PENDING_REVIEW',
                    pdfUrl,
                }
            });
        }

        // Pure QCM: auto-assign level (original logic)
        const percentage = qcmPercentage;
        let assignedLevel = 'A1';
        if (percentage >= 95) assignedLevel = 'C2';
        else if (percentage >= 80) assignedLevel = 'C1';
        else if (percentage >= 65) assignedLevel = 'B2';
        else if (percentage >= 50) assignedLevel = 'B1';
        else if (percentage >= 30) assignedLevel = 'A2';

        const result = await prisma.languageTestResult.create({
            data: {
                userId,
                language: test.language,
                score: Math.round(percentage),
                assignedLevel,
                status: 'COMPLETED',
                answers: JSON.stringify(answers),
                pdfUrl,
            }
        });

        // Auto-assign to language group (existing logic preserved)
        const levelPrefix = languageCodeToLevelPrefix(test.language);
        const fullLevelName = levelPrefix ? `${levelPrefix} ${assignedLevel}` : assignedLevel;

        let languageLevelRecord = await prisma.level.findFirst({
            where: { name: fullLevelName, category: 'Language' }
        });

        if (!languageLevelRecord && levelPrefix) {
            languageLevelRecord = await prisma.level.upsert({
                where: { name: fullLevelName },
                update: { category: 'Language' },
                create: { name: fullLevelName, category: 'Language', order: languageLevelOrder(levelPrefix, assignedLevel) },
            });
        }

        if (languageLevelRecord) {
            const allLangSubs = await prisma.userSubscription.findMany({
                where: { userId, status: { in: ['ACTIVE', 'PENDING'] }, pack: { category: { in: LANGUAGE_CATEGORIES } } },
                include: { pack: true }
            });
            const langSubscription = allLangSubs.find(sub => packNameToLanguageCode(sub.pack?.name || '') === test.language);

            let fallbackPackId: number | null = null;
            if (!langSubscription && levelPrefix) {
                const langPack = await prisma.pack.findFirst({ where: { category: { in: LANGUAGE_CATEGORIES }, name: { contains: levelPrefix, mode: 'insensitive' } } });
                if (langPack) fallbackPackId = langPack.id;
            }

            const packIdForGroup = langSubscription?.packId ?? fallbackPackId;
            if (packIdForGroup) {
                const alreadyInGroup = await prisma.group.findFirst({ where: { levelId: languageLevelRecord.id, packId: packIdForGroup, students: { some: { id: userId } } } });
                if (!alreadyInGroup) {
                    const isIndividualSub = await userHasIndividualSubscriptionForPack(userId, packIdForGroup);
                    const group = isIndividualSub ? await createIndividualGroup(languageLevelRecord.id, packIdForGroup, userId) : await getAvailableGroup(languageLevelRecord.id, packIdForGroup);
                    await prisma.user.update({ where: { id: userId }, data: { groups: { connect: { id: group.id } } } });
                    await prisma.group.update({ where: { id: group.id }, data: { currentCount: { increment: 1 } } });
                }
            }

            const currentUser = await prisma.user.findUnique({ where: { id: userId }, select: { selectedLevelId: true, studentGoal: true } });
            if (currentUser && (!currentUser.selectedLevelId || currentUser.studentGoal === 'LANGUAGES')) {
                await prisma.user.update({ where: { id: userId }, data: { selectedLevelId: languageLevelRecord.id } });
            }
        }

        // Check remaining tests
        const userWithSubs = await prisma.user.findUnique({
            where: { id: userId },
            include: { subscriptions: { where: { status: { in: ['ACTIVE', 'PENDING'] } }, include: { pack: true } }, testResults: true }
        });
        if (userWithSubs) {
            const requiredLanguages = userWithSubs.subscriptions.filter(sub => isLanguageCategory(sub.pack?.category)).map(sub => packNameToLanguageCode(sub.pack?.name || '')).filter((l): l is 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN' => l !== null);
            const uniqueRequired = Array.from(new Set(requiredLanguages));
            const completedLanguages = userWithSubs.testResults.filter(r => r.status !== 'PENDING_REVIEW').map(r => r.language);
            if (uniqueRequired.every(lang => completedLanguages.includes(lang))) {
                await prisma.user.update({ where: { id: userId }, data: { hasPassedPlacementTest: true } });
            }
        }

        res.status(201).json({
            status: 'success',
            data: { score: qcmScore, totalQuestions: test.questions.length, percentage: Math.round(percentage), assignedLevel, reviewStatus: 'COMPLETED', pdfUrl }
        });
    } catch (error) {
        console.error('Submit test error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit test' });
    }
};

// --- REVIEW PLACEMENT TEST ---
export const reviewPlacementTest = async (req: Request, res: Response) => {
    try {
        const reviewerId = (req as any).user.userId;
        const { resultId } = req.params;
        const { finalScore, assignedLevel, reviewerComments } = req.body;

        const result = await prisma.languageTestResult.findUnique({ where: { id: parseInt(resultId as string) } });
        if (!result) return res.status(404).json({ status: 'error', message: 'Résultat non trouvé' });
        if (result.status !== 'PENDING_REVIEW') return res.status(400).json({ status: 'error', message: 'Déjà corrigé' });

        const updated = await prisma.languageTestResult.update({
            where: { id: parseInt(resultId as string) },
            data: { status: 'REVIEWED', finalScore: parseFloat(finalScore), assignedLevel, reviewedById: reviewerId, reviewedAt: new Date(), reviewerComments }
        });

        // Now auto-assign to group based on admin's chosen level
        if (assignedLevel) {
            const levelPrefix = languageCodeToLevelPrefix(result.language);
            const fullLevelName = levelPrefix ? `${levelPrefix} ${assignedLevel}` : assignedLevel;
            let languageLevelRecord = await prisma.level.findFirst({ where: { name: fullLevelName, category: 'Language' } });
            if (!languageLevelRecord && levelPrefix) {
                languageLevelRecord = await prisma.level.upsert({ where: { name: fullLevelName }, update: { category: 'Language' }, create: { name: fullLevelName, category: 'Language', order: languageLevelOrder(levelPrefix, assignedLevel) } });
            }
            if (languageLevelRecord) {
                const allLangSubs = await prisma.userSubscription.findMany({ where: { userId: result.userId, status: { in: ['ACTIVE', 'PENDING'] }, pack: { category: { in: LANGUAGE_CATEGORIES } } }, include: { pack: true } });
                const langSub = allLangSubs.find(s => packNameToLanguageCode(s.pack?.name || '') === result.language);
                let fallbackPackId: number | null = null;
                if (!langSub && levelPrefix) {
                    const lp = await prisma.pack.findFirst({ where: { category: { in: LANGUAGE_CATEGORIES }, name: { contains: levelPrefix, mode: 'insensitive' } } });
                    if (lp) fallbackPackId = lp.id;
                }
                const packIdForGroup = langSub?.packId ?? fallbackPackId;
                if (packIdForGroup) {
                    const alreadyIn = await prisma.group.findFirst({ where: { levelId: languageLevelRecord.id, packId: packIdForGroup, students: { some: { id: result.userId } } } });
                    if (!alreadyIn) {
                        const isInd = await userHasIndividualSubscriptionForPack(result.userId, packIdForGroup);
                        const group = isInd ? await createIndividualGroup(languageLevelRecord.id, packIdForGroup, result.userId) : await getAvailableGroup(languageLevelRecord.id, packIdForGroup);
                        await prisma.user.update({ where: { id: result.userId }, data: { groups: { connect: { id: group.id } } } });
                        await prisma.group.update({ where: { id: group.id }, data: { currentCount: { increment: 1 } } });
                    }
                }
                await prisma.user.update({ where: { id: result.userId }, data: { selectedLevelId: languageLevelRecord.id } });
            }

            // Check if all tests done
            const userWithSubs = await prisma.user.findUnique({ where: { id: result.userId }, include: { subscriptions: { where: { status: { in: ['ACTIVE', 'PENDING'] } }, include: { pack: true } }, testResults: true } });
            if (userWithSubs) {
                const reqLangs = userWithSubs.subscriptions.filter(s => isLanguageCategory(s.pack?.category)).map(s => packNameToLanguageCode(s.pack?.name || '')).filter((l): l is 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN' => l !== null);
                const done = userWithSubs.testResults.filter(r => r.status !== 'PENDING_REVIEW').map(r => r.language);
                if (Array.from(new Set(reqLangs)).every(l => done.includes(l))) {
                    await prisma.user.update({ where: { id: result.userId }, data: { hasPassedPlacementTest: true } });
                }
            }
        }

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('reviewPlacementTest error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to review test' });
    }
};

export const getPendingPlacementReviews = async (req: Request, res: Response) => {
    try {
        const pending = await prisma.languageTestResult.findMany({
            where: { status: 'PENDING_REVIEW' },
            include: { user: { select: { id: true, fullName: true, email: true } } },
            orderBy: { id: 'asc' },
        });
        
        // Attach the active test questions for each result's language
        const enrichedPending = await Promise.all(pending.map(async (result) => {
            const test = await prisma.placementTest.findFirst({
                where: { language: result.language, isPublished: true },
                include: { questions: { orderBy: { order: 'asc' } } }
            });
            return {
                ...result,
                test
            };
        }));
        
        res.status(200).json({ status: 'success', data: enrichedPending });
    } catch (error) {
        console.error('getPendingPlacementReviews error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch pending reviews' });
    }
};
