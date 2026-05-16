import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { generateQuizFromText, extractTextFromPdf } from '../lib/aiService';
import { AuthRequest } from '../middleware/auth.middleware';
import { createSystemNotification } from './notification.controller';

// --- TRAINER ENDPOINTS ---

export const getTrainerQuizzes = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user!.userId;
        const quizzes = await prisma.quiz.findMany({
            where: { authorId: trainerId },
            include: {
                _count: { select: { questions: true, attempts: true } },
                group: { select: { name: true, level: { select: { name: true } } } },
                course: { select: { title: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        res.status(200).json({ status: 'success', data: quizzes });
    } catch (error) {
        console.error('getTrainerQuizzes error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch quizzes' });
    }
};

export const getQuizById = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(id as string) },
            include: {
                questions: { orderBy: { order: 'asc' } },
                group: { select: { name: true, level: { select: { name: true } } } },
                course: { select: { title: true } },
                attempts: {
                    include: { user: { select: { id: true, fullName: true, email: true } } },
                    orderBy: { startedAt: 'desc' },
                },
            },
        });
        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });
        res.status(200).json({ status: 'success', data: quiz });
    } catch (error) {
        console.error('getQuizById error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch quiz' });
    }
};

export const createQuiz = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user!.userId;
        const { title, description, duration, groupId, courseId, type } = req.body;

        const quiz = await prisma.quiz.create({
            data: {
                title,
                description,
                duration: duration ? parseInt(duration) : 30,
                type: type || 'COURSE',
                isPublished: req.body.isPublished || false,
                authorId: trainerId,
                groupId: groupId ? parseInt(groupId) : null,
                courseId: courseId ? parseInt(courseId) : null,
            },
        });

        if (quiz.isPublished) {
            if (quiz.type === 'COURSE' && quiz.courseId) {
                await createSystemNotification({
                    title: 'Nouveau Quiz de Cours',
                    message: `Un nouveau quiz a été ajouté au cours: ${quiz.title}`,
                    target: 'STUDENTS',
                    type: 'COURSE',
                    sourceId: quiz.courseId,
                    actorId: trainerId
                });
            } else if (quiz.type === 'GENERAL' && quiz.groupId) {
                await createSystemNotification({
                    title: 'Nouvel Examen',
                    message: `Un nouvel examen est disponible: ${quiz.title}`,
                    target: 'GROUP',
                    type: 'SYSTEM',
                    groupId: quiz.groupId,
                    actorId: trainerId
                });
            }
        }

        res.status(201).json({ status: 'success', data: quiz });
    } catch (error) {
        console.error('createQuiz error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to create quiz' });
    }
};

export const updateQuiz = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { title, description, duration, isPublished, groupId, courseId, type } = req.body;

        const oldQuiz = await prisma.quiz.findUnique({ where: { id: parseInt(id as string) } });
        if (!oldQuiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });

        const quiz = await prisma.quiz.update({
            where: { id: parseInt(id as string) },
            data: {
                title,
                description,
                duration: duration !== undefined ? parseInt(duration) : undefined,
                isPublished,
                type,
                groupId: groupId !== undefined ? (groupId ? parseInt(groupId) : null) : undefined,
                courseId: courseId !== undefined ? (courseId ? parseInt(courseId) : null) : undefined,
            },
        });

        // Notify if published now but wasn't before
        if (quiz.isPublished && !oldQuiz.isPublished) {
            if (quiz.type === 'COURSE' && quiz.courseId) {
                await createSystemNotification({
                    title: 'Nouveau Quiz de Cours',
                    message: `Un nouveau quiz a été ajouté au cours: ${quiz.title}`,
                    target: 'STUDENTS',
                    type: 'COURSE',
                    sourceId: quiz.courseId,
                    actorId: req.user!.userId
                });
            } else if (quiz.type === 'GENERAL' && quiz.groupId) {
                await createSystemNotification({
                    title: 'Nouvel Examen',
                    message: `Un nouvel examen est disponible: ${quiz.title}`,
                    target: 'GROUP',
                    type: 'SYSTEM',
                    groupId: quiz.groupId,
                    actorId: req.user!.userId
                });
            }
        }

        res.status(200).json({ status: 'success', data: quiz });
    } catch (error) {
        console.error('updateQuiz error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update quiz' });
    }
};

export const deleteQuiz = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.quiz.delete({ where: { id: parseInt(id as string) } });
        res.status(200).json({ status: 'success', message: 'Quiz deleted' });
    } catch (error) {
        console.error('deleteQuiz error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete quiz' });
    }
};

// --- QUESTIONS ---

export const addQuestion = async (req: AuthRequest, res: Response) => {
    try {
        const { quizId } = req.params;
        const { questionText, questionType, options, correctOption, order } = req.body;

        const question = await prisma.quizQuestion.create({
            data: {
                quizId: parseInt(quizId as string),
                questionText,
                questionType: questionType || 'QCM',
                options: questionType === 'OPEN_ENDED' ? [] : options,
                correctOption: questionType === 'OPEN_ENDED' ? 0 : correctOption,
                order: order || 0,
            },
        });
        res.status(201).json({ status: 'success', data: question });
    } catch (error) {
        console.error('addQuestion error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to add question' });
    }
};

export const updateQuestion = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { questionText, questionType, options, correctOption, order } = req.body;

        const question = await prisma.quizQuestion.update({
            where: { id: parseInt(id as string) },
            data: {
                questionText,
                questionType: questionType || undefined,
                options: questionType === 'OPEN_ENDED' ? [] : options,
                correctOption: questionType === 'OPEN_ENDED' ? 0 : correctOption,
                order: order !== undefined ? order : undefined,
            },
        });
        res.status(200).json({ status: 'success', data: question });
    } catch (error) {
        console.error('updateQuestion error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to update question' });
    }
};

export const deleteQuestion = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        await prisma.quizQuestion.delete({ where: { id: parseInt(id as string) } });
        res.status(200).json({ status: 'success', message: 'Question deleted' });
    } catch (error) {
        console.error('deleteQuestion error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to delete question' });
    }
};

// --- AI GENERATION ---

export const generateFromPdf = async (req: AuthRequest, res: Response) => {
    try {
        const { quizId } = req.params;
        const file = req.file;
        const { qcmCount, openEndedCount, numberOfQuestions, language } = req.body;

        if (!file) {
            return res.status(400).json({ status: 'error', message: 'No file uploaded' });
        }

        const quiz = await prisma.quiz.findUnique({ where: { id: parseInt(quizId as string) } });
        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });

        const textContent = await extractTextFromPdf(file.path);

        if (!textContent || textContent.trim().length < 50) {
            return res.status(400).json({
                status: 'error',
                message: 'Le PDF ne contient pas assez de texte exploitable.',
            });
        }

        const resolvedQcmCount = parseInt(qcmCount) || parseInt(numberOfQuestions) || 10;
        const resolvedOpenEndedCount = parseInt(openEndedCount) || 0;

        const questions = await generateQuizFromText(
            textContent,
            resolvedQcmCount,
            resolvedOpenEndedCount,
            language || 'fr'
        );

        const existingCount = await prisma.quizQuestion.count({ where: { quizId: parseInt(quizId as string) } });

        const created = await Promise.all(
            questions.map((q, idx) =>
                prisma.quizQuestion.create({
                    data: {
                        quizId: parseInt(quizId as string),
                        questionText: q.questionText,
                        questionType: q.questionType || 'QCM',
                        options: q.options,
                        correctOption: q.correctOption,
                        order: existingCount + idx + 1,
                    },
                })
            )
        );

        await prisma.quiz.update({
            where: { id: parseInt(quizId as string) },
            data: {
                isAiGenerated: true,
                sourceFileUrl: `/uploads/${file.filename}`,
            },
        });

        res.status(200).json({
            status: 'success',
            message: `${created.length} questions générées par IA`,
            data: created,
        });
    } catch (error) {
        console.error('generateFromPdf error:', error);
        res.status(500).json({
            status: 'error',
            message: error instanceof Error ? error.message : 'Failed to generate quiz from PDF',
        });
    }
};

// --- QUIZ ANALYTICS ---

export const getQuizAnalytics = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const trainerId = req.user!.userId;

        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(id as string) },
            include: {
                questions: { orderBy: { order: 'asc' } },
                attempts: {
                    where: { completedAt: { not: null } },
                    include: { user: { select: { id: true, fullName: true } } },
                },
            },
        });

        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });
        if (quiz.authorId !== trainerId) return res.status(403).json({ status: 'error', message: 'Non autorisé' });

        const completedAttempts = quiz.attempts;
        const totalAttempts = completedAttempts.length;
        const totalQuestionsCount = quiz.questions.length || 1;

        const totalScore = completedAttempts.reduce((sum, a) => sum + ((a.finalScore ?? a.score) || 0), 0);
        const avgScore = totalAttempts > 0 ? Math.round((totalScore / totalAttempts) * 10) / 10 : 0;
        const avgPercentage = totalAttempts > 0 ? Math.round((totalScore / (totalAttempts * totalQuestionsCount)) * 100) : 0;
        const passCount = completedAttempts.filter(a => ((a.finalScore ?? a.score) || 0) / a.totalQuestions >= 0.7).length;
        const passRate = totalAttempts > 0 ? Math.round((passCount / totalAttempts) * 100) : 0;

        const questionStats = quiz.questions.map(q => {
            let correct = 0;
            let total = 0;
            completedAttempts.forEach(a => {
                const answersMap: Record<string, number> = JSON.parse(a.answers || '{}');
                if (answersMap[q.id.toString()] !== undefined) {
                    total++;
                    if (answersMap[q.id.toString()] === q.correctOption) correct++;
                }
            });
            return {
                id: q.id,
                questionText: q.questionText,
                correctCount: correct,
                totalAnswered: total,
                successRate: total > 0 ? Math.round((correct / total) * 100) : 0,
            };
        });

        const distribution = { excellent: 0, good: 0, average: 0, poor: 0 };
        completedAttempts.forEach(a => {
            const currentScore = a.finalScore ?? a.score ?? 0;
            const pct = (currentScore / a.totalQuestions) * 100;
            if (pct >= 80) distribution.excellent++;
            else if (pct >= 60) distribution.good++;
            else if (pct >= 40) distribution.average++;
            else distribution.poor++;
        });

        res.status(200).json({
            status: 'success',
            data: { totalAttempts, avgScore, avgPercentage, passRate, questionStats, distribution },
        });
    } catch (error) {
        console.error('getQuizAnalytics error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch analytics' });
    }
};

// --- STUDENT ENDPOINTS ---

export const getStudentQuizzes = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;

        const student = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                groups: { select: { id: true } },
                enrollments: { select: { courseId: true } },
            },
        });

        if (!student) return res.status(404).json({ status: 'error', message: 'Student not found' });

        const groupIds = student.groups.map(g => g.id);
        const courseIds = student.enrollments.map(e => e.courseId);

        const quizzes = await prisma.quiz.findMany({
            where: {
                isPublished: true,
                // Only return GENERAL quizzes (group-assigned, no courseId)
                // COURSE-specific quizzes are served via /student/course/:courseId
                type: 'GENERAL',
                OR: [
                    { groupId: { in: groupIds } },
                    { courseId: { in: courseIds } },
                ],
            },
            include: {
                _count: { select: { questions: true } },
                author: { select: { fullName: true } },
                group: { select: { name: true, level: { select: { name: true } } } },
                course: { select: { title: true } },
                attempts: {
                    where: { userId },
                    select: { score: true, finalScore: true, reviewerComments: true, totalQuestions: true, completedAt: true, status: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({ status: 'success', data: quizzes });
    } catch (error) {
        console.error('getStudentQuizzes error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch quizzes' });
    }
};

export const getStudentCourseQuizzes = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const courseId = parseInt(req.params.courseId as string);

        const quizzes = await prisma.quiz.findMany({
            where: {
                isPublished: true,
                courseId,
                type: 'COURSE',
            },
            include: {
                _count: { select: { questions: true } },
                author: { select: { fullName: true } },
                course: { select: { title: true } },
                attempts: {
                    where: { userId },
                    select: { score: true, finalScore: true, reviewerComments: true, totalQuestions: true, completedAt: true, status: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        res.status(200).json({ status: 'success', data: quizzes });
    } catch (error) {
        console.error('getStudentCourseQuizzes error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch course quizzes' });
    }
};

export const getStudentQuizDetail = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const userId = req.user!.userId;

        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(id as string), isPublished: true },
            include: {
                questions: {
                    orderBy: { order: 'asc' },
                    select: { id: true, questionText: true, options: true, order: true, questionType: true },
                },
                author: { select: { fullName: true } },
                _count: { select: { questions: true } },
            },
        });

        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });

        const existingAttempt = await prisma.quizAttempt.findUnique({
            where: { userId_quizId: { userId, quizId: parseInt(id as string) } },
        });

        if (existingAttempt?.completedAt) {
            return res.status(400).json({
                status: 'error',
                message: 'Vous avez déjà complété ce quiz.',
                data: existingAttempt,
            });
        }

        res.status(200).json({ status: 'success', data: quiz });
    } catch (error) {
        console.error('getStudentQuizDetail error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch quiz' });
    }
};

export const submitQuiz = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        const { quizId, answers } = req.body;

        const quiz = await prisma.quiz.findUnique({
            where: { id: quizId },
            include: { questions: true },
        });

        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });

        const existing = await prisma.quizAttempt.findUnique({
            where: { userId_quizId: { userId, quizId } },
        });

        if (existing?.completedAt) {
            return res.status(400).json({ status: 'error', message: 'Quiz déjà soumis' });
        }

        // Only auto-score QCM questions
        let score = 0;
        const qcmQuestions = quiz.questions.filter(q => q.questionType === 'QCM');
        const openEndedQuestions = quiz.questions.filter(q => q.questionType === 'OPEN_ENDED');

        qcmQuestions.forEach(q => {
            if (answers[q.id] === q.correctOption) {
                score++;
            }
        });

        const hasOpenEnded = openEndedQuestions.length > 0;
        const status = hasOpenEnded ? 'PENDING_REVIEW' : 'COMPLETED';

        const attempt = await prisma.quizAttempt.upsert({
            where: { userId_quizId: { userId, quizId } },
            update: {
                score,
                totalQuestions: quiz.questions.length,
                answers: JSON.stringify(answers),
                status,
                completedAt: new Date(),
            },
            create: {
                userId,
                quizId,
                score,
                totalQuestions: quiz.questions.length,
                answers: JSON.stringify(answers),
                status,
                completedAt: new Date(),
            },
        });

        res.status(200).json({
            status: 'success',
            data: {
                score,
                totalQuestions: quiz.questions.length,
                percentage: Math.round((score / quiz.questions.length) * 100),
                reviewStatus: status,
                qcmQuestions: qcmQuestions.length,
                openEndedQuestions: openEndedQuestions.length,
            },
        });
    } catch (error) {
        console.error('submitQuiz error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit quiz' });
    }
};

// --- QUIZ REVIEW (Trainer) ---

export const getPendingQuizReviews = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user!.userId;

        const attempts = await prisma.quizAttempt.findMany({
            where: {
                status: 'PENDING_REVIEW',
                quiz: { authorId: trainerId },
            },
            include: {
                user: { select: { id: true, fullName: true, email: true } },
                quiz: {
                    include: {
                        questions: { orderBy: { order: 'asc' } },
                    },
                },
            },
            orderBy: { completedAt: 'desc' },
        });

        // Parse answers from JSON string
        const parsed = attempts.map(a => ({
            ...a,
            answers: typeof a.answers === 'string' ? JSON.parse(a.answers) : (a.answers || {}),
        }));

        res.status(200).json({ status: 'success', data: parsed });
    } catch (error) {
        console.error('getPendingQuizReviews error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch pending reviews' });
    }
};

export const reviewQuizAttempt = async (req: AuthRequest, res: Response) => {
    try {
        const { attemptId } = req.params;
        const reviewerId = req.user!.userId;
        const { openEndedScores, reviewerComments, finalScore } = req.body;

        const attempt = await prisma.quizAttempt.findUnique({
            where: { id: parseInt(attemptId as string) },
            include: { quiz: true },
        });

        if (!attempt) return res.status(404).json({ status: 'error', message: 'Attempt not found' });
        if (attempt.quiz.authorId !== reviewerId) return res.status(403).json({ status: 'error', message: 'Non autorisé' });
        if (attempt.status !== 'PENDING_REVIEW') return res.status(400).json({ status: 'error', message: 'Déjà corrigé' });

        await prisma.quizAttempt.update({
            where: { id: parseInt(attemptId as string) },
            data: {
                status: 'REVIEWED',
                finalScore: finalScore !== undefined ? finalScore : undefined,
                openEndedScores: openEndedScores ? JSON.stringify(openEndedScores) : undefined,
                reviewerComments: reviewerComments || undefined,
                reviewedById: reviewerId,
                reviewedAt: new Date(),
            },
        });

        res.status(200).json({ status: 'success', message: 'Correction soumise' });
    } catch (error) {
        console.error('reviewQuizAttempt error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit review' });
    }
};

// --- TRAINER: Get assignment options (groups + courses) ---

export const getAssignmentOptions = async (req: AuthRequest, res: Response) => {
    try {
        const trainerId = req.user!.userId;

        const trainer = await prisma.user.findUnique({
            where: { id: trainerId },
            include: {
                specializations: {
                    include: {
                        groups: {
                            include: { level: { select: { name: true } } },
                        },
                    },
                },
                courses: {
                    where: { published: true },
                    select: { id: true, title: true },
                },
            },
        });

        if (!trainer) return res.status(404).json({ status: 'error', message: 'Trainer not found' });

        const groups = trainer.specializations.flatMap(s =>
            s.groups.map(g => ({
                id: g.id,
                name: g.name,
                levelId: g.levelId,
                levelName: g.level.name,
            }))
        );

        const uniqueGroups = Array.from(new Map(groups.map(g => [g.id, g])).values());

        const courses = await prisma.course.findMany({
            where: {
                id: { in: trainer.courses.map(c => c.id) }
            },
            select: {
                id: true,
                title: true,
                levelId: true
            }
        });

        res.status(200).json({
            status: 'success',
            data: {
                groups: uniqueGroups,
                courses: courses,
            },
        });
    } catch (error) {
        console.error('getAssignmentOptions error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch assignment options' });
    }
};
