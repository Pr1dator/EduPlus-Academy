import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { createIndividualGroup, getAvailableGroup, userHasIndividualSubscriptionForPack } from '../lib/groupAssignment';
import { isLanguageCategory, LANGUAGE_CATEGORIES, packNameToLanguageCode, languageCodeToLevelPrefix, languageLevelOrder } from '../lib/categoryUtils';
import { extractTextFromPdf, generatePlacementQuestions } from '../lib/aiService';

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
                        options: q.options,
                        correctOption: q.correctOption,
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

        let assignedLevel = 'A1';
        if (percentage >= 95) assignedLevel = 'C2';
        else if (percentage >= 80) assignedLevel = 'C1';
        else if (percentage >= 65) assignedLevel = 'B2';
        else if (percentage >= 50) assignedLevel = 'B1';
        else if (percentage >= 30) assignedLevel = 'A2';

        // Store result
        const result = await prisma.languageTestResult.create({
            data: {
                userId,
                language: test.language,
                score: Math.round(percentage),
                assignedLevel
            }
        });

        // Auto-assign to language group based on test result
        // Level records are named "Anglais A1", "Français B2", etc.
        const levelPrefix = languageCodeToLevelPrefix(test.language);
        const fullLevelName = levelPrefix ? `${levelPrefix} ${assignedLevel}` : assignedLevel;

        // Fix 1: Auto-create level if it doesn't exist (self-healing)
        let languageLevelRecord = await prisma.level.findFirst({
            where: { name: fullLevelName, category: 'Language' }
        });

        if (!languageLevelRecord && levelPrefix) {
            console.log(`Auto-creating missing Language level: "${fullLevelName}"`);
            languageLevelRecord = await prisma.level.upsert({
                where: { name: fullLevelName },
                update: { category: 'Language' },
                create: {
                    name: fullLevelName,
                    category: 'Language',
                    order: languageLevelOrder(levelPrefix, assignedLevel),
                },
            });
        }

        if (languageLevelRecord) {
            // Fix 2: Also include PENDING subscriptions (student may take test before admin approves)
            const allLangSubs = await prisma.userSubscription.findMany({
                where: {
                    userId,
                    status: { in: ['ACTIVE', 'PENDING'] },
                    pack: { category: { in: LANGUAGE_CATEGORIES } }
                },
                include: { pack: true }
            });

            const langSubscription = allLangSubs.find(sub =>
                packNameToLanguageCode(sub.pack?.name || '') === test.language
            );

            // Fix 3: Fallback — find the language pack directly if no subscription matched
            let fallbackPackId: number | null = null;
            if (!langSubscription && levelPrefix) {
                const langPack = await prisma.pack.findFirst({
                    where: {
                        category: { in: LANGUAGE_CATEGORIES },
                        name: { contains: levelPrefix, mode: 'insensitive' },
                    }
                });
                if (langPack) {
                    fallbackPackId = langPack.id;
                    console.log(`Using fallback pack "${langPack.name}" (id=${langPack.id}) for user ${userId}`);
                }
            }

            const packIdForGroup = langSubscription?.packId ?? fallbackPackId;

            if (packIdForGroup) {
                const alreadyInGroup = await prisma.group.findFirst({
                    where: {
                        levelId: languageLevelRecord.id,
                        packId: packIdForGroup,
                        students: { some: { id: userId } }
                    }
                });

                if (!alreadyInGroup) {
                    const isIndividualSub = await userHasIndividualSubscriptionForPack(userId, packIdForGroup);
                    const group = isIndividualSub
                        ? await createIndividualGroup(languageLevelRecord.id, packIdForGroup, userId)
                        : await getAvailableGroup(languageLevelRecord.id, packIdForGroup);
                    await prisma.user.update({
                        where: { id: userId },
                        data: { groups: { connect: { id: group.id } } }
                    });
                    await prisma.group.update({
                        where: { id: group.id },
                        data: { currentCount: { increment: 1 } }
                    });
                    console.log(
                        `Assigned user ${userId} to ${isIndividualSub ? 'individual' : 'shared'} group ${group.name} (level=${fullLevelName}, pack=${packIdForGroup})`
                    );
                }
            } else {
                console.warn(`No language pack found for user ${userId}, language ${test.language}`);
            }

            // Fix 4: Update selectedLevelId so the user record reflects the language level
            const currentUser = await prisma.user.findUnique({
                where: { id: userId },
                select: { selectedLevelId: true, studentGoal: true }
            });
            if (currentUser && (!currentUser.selectedLevelId || currentUser.studentGoal === 'LANGUAGES')) {
                await prisma.user.update({
                    where: { id: userId },
                    data: { selectedLevelId: languageLevelRecord.id }
                });
            }
        } else {
            console.warn(`Could not resolve Language level for "${fullLevelName}".`);
        }

        // Smart Check: Does the user have other language tests remaining?
        const userWithSubs = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                subscriptions: {
                    where: { status: { in: ['ACTIVE', 'PENDING'] } },
                    include: { pack: true }
                },
                testResults: true
            }
        });

        if (userWithSubs) {
            const requiredLanguages = userWithSubs.subscriptions
                .filter(sub => isLanguageCategory(sub.pack?.category))
                .map(sub => packNameToLanguageCode(sub.pack?.name || ''))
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
