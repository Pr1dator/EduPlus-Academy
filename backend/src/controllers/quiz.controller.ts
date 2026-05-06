import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import { generateQuizFromText, extractTextFromPdf } from '../lib/aiService';
import { AuthRequest } from '../middleware/auth.middleware';
import { generateSubmissionPdf } from '../lib/pdfGenerator';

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
                authorId: trainerId,
                groupId: groupId ? parseInt(groupId) : null,
                courseId: courseId ? parseInt(courseId) : null,
            },
        });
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
        const { questionText, options, correctOption, order } = req.body;

        const question = await prisma.quizQuestion.update({
            where: { id: parseInt(id as string) },
            data: {
                questionText,
                options,
                correctOption,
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
        const { qcmCount, openEndedCount, language } = req.body;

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

        const questions = await generateQuizFromText(
            textContent,
            parseInt(qcmCount) || 10,
            parseInt(openEndedCount) || 0,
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
                        options: q.questionType === 'OPEN_ENDED' ? [] : q.options,
                        correctOption: q.questionType === 'OPEN_ENDED' ? 0 : q.correctOption,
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

        const totalScore = completedAttempts.reduce((sum, a) => sum + (a.score || 0), 0);
        const avgScore = totalAttempts > 0 ? Math.round((totalScore / totalAttempts) * 10) / 10 : 0;
        const avgPercentage = totalAttempts > 0 ? Math.round((totalScore / (totalAttempts * totalQuestionsCount)) * 100) : 0;
        const passCount = completedAttempts.filter(a => (a.score || 0) / a.totalQuestions >= 0.7).length;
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
            const pct = ((a.score || 0) / a.totalQuestions) * 100;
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
                    select: { score: true, totalQuestions: true, completedAt: true },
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
                    select: { score: true, totalQuestions: true, completedAt: true },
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
                    select: { id: true, questionText: true, questionType: true, options: true, order: true },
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
            include: { questions: { orderBy: { order: 'asc' } } },
        });

        if (!quiz) return res.status(404).json({ status: 'error', message: 'Quiz not found' });

        const existing = await prisma.quizAttempt.findUnique({
            where: { userId_quizId: { userId, quizId } },
        });

        if (existing?.completedAt) {
            return res.status(400).json({ status: 'error', message: 'Quiz déjà soumis' });
        }

        // Auto-score QCM questions only
        const qcmQuestions = quiz.questions.filter(q => q.questionType === 'QCM');
        const openEndedQuestions = quiz.questions.filter(q => q.questionType === 'OPEN_ENDED');
        let qcmScore = 0;
        qcmQuestions.forEach(q => {
            if (answers[q.id] === q.correctOption) {
                qcmScore++;
            }
        });

        const hasOpenEnded = openEndedQuestions.length > 0;
        const status = hasOpenEnded ? 'PENDING_REVIEW' : 'COMPLETED';

        // Get student info for PDF
        const student = await prisma.user.findUnique({
            where: { id: userId },
            select: { fullName: true, email: true },
        });

        // Generate PDF report
        let pdfUrl: string | null = null;
        try {
            pdfUrl = await generateSubmissionPdf({
                title: quiz.title,
                studentName: student?.fullName || 'Étudiant',
                studentEmail: student?.email || '',
                testType: 'QUIZ',
                questions: quiz.questions.map(q => ({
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

        const attempt = await prisma.quizAttempt.upsert({
            where: { userId_quizId: { userId, quizId } },
            update: {
                score: qcmScore,
                totalQuestions: quiz.questions.length,
                answers: JSON.stringify(answers),
                status,
                pdfUrl,
                completedAt: new Date(),
            },
            create: {
                userId,
                quizId,
                score: qcmScore,
                totalQuestions: quiz.questions.length,
                answers: JSON.stringify(answers),
                status,
                pdfUrl,
                completedAt: new Date(),
            },
        });

        res.status(200).json({
            status: 'success',
            data: {
                score: qcmScore,
                totalQuestions: quiz.questions.length,
                qcmQuestions: qcmQuestions.length,
                openEndedQuestions: openEndedQuestions.length,
                percentage: qcmQuestions.length > 0 ? Math.round((qcmScore / qcmQuestions.length) * 100) : 0,
                reviewStatus: status,
                pdfUrl,
            },
        });
    } catch (error) {
        console.error('submitQuiz error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to submit quiz' });
    }
};

// --- REVIEW ENDPOINTS ---

export const getPendingReviews = async (req: AuthRequest, res: Response) => {
    try {
        const reviewerId = req.user!.userId;
        const reviewer = await prisma.user.findUnique({ where: { id: reviewerId }, select: { role: true } });

        if (!reviewer || (reviewer.role !== 'TRAINER' && reviewer.role !== 'ADMIN')) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé' });
        }

        const whereClause: any = { status: 'PENDING_REVIEW' };

        // Trainers only see quizzes they authored
        if (reviewer.role === 'TRAINER') {
            whereClause.quiz = { authorId: reviewerId };
        }

        const pendingAttempts = await prisma.quizAttempt.findMany({
            where: whereClause,
            include: {
                user: { select: { id: true, fullName: true, email: true } },
                quiz: {
                    select: {
                        id: true,
                        title: true,
                        type: true,
                        questions: { orderBy: { order: 'asc' } },
                        author: { select: { fullName: true } },
                        group: { select: { name: true, level: { select: { name: true } } } },
                    },
                },
            },
            orderBy: { completedAt: 'asc' },
        });

        res.status(200).json({ status: 'success', data: pendingAttempts });
    } catch (error) {
        console.error('getPendingReviews error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch pending reviews' });
    }
};

export const reviewQuizAttempt = async (req: AuthRequest, res: Response) => {
    try {
        const reviewerId = req.user!.userId;
        const { attemptId } = req.params;
        const { openEndedScores, reviewerComments, finalScore } = req.body;

        const reviewer = await prisma.user.findUnique({ where: { id: reviewerId }, select: { role: true } });
        if (!reviewer || (reviewer.role !== 'TRAINER' && reviewer.role !== 'ADMIN')) {
            return res.status(403).json({ status: 'error', message: 'Non autorisé' });
        }

        const attempt = await prisma.quizAttempt.findUnique({
            where: { id: parseInt(attemptId as string) },
            include: { quiz: { include: { questions: true } } },
        });

        if (!attempt) return res.status(404).json({ status: 'error', message: 'Tentative non trouvée' });
        if (attempt.status !== 'PENDING_REVIEW') {
            return res.status(400).json({ status: 'error', message: 'Cette tentative a déjà été corrigée' });
        }

        const updated = await prisma.quizAttempt.update({
            where: { id: parseInt(attemptId as string) },
            data: {
                status: 'REVIEWED',
                reviewedById: reviewerId,
                reviewedAt: new Date(),
                reviewerComments,
                finalScore: finalScore !== undefined ? parseInt(finalScore) : (attempt.score || 0),
                openEndedScores: openEndedScores ? JSON.stringify(openEndedScores) : null,
            },
        });

        res.status(200).json({ status: 'success', data: updated });
    } catch (error) {
        console.error('reviewQuizAttempt error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to review attempt' });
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
                levelName: g.level.name,
            }))
        );

        const uniqueGroups = Array.from(new Map(groups.map(g => [g.id, g])).values());

        res.status(200).json({
            status: 'success',
            data: {
                groups: uniqueGroups,
                courses: trainer.courses,
            },
        });
    } catch (error) {
        console.error('getAssignmentOptions error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch assignment options' });
    }
};

// --- STUDENT: Get quiz attempt status ---

export const getStudentQuizStatus = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;

        const attempts = await prisma.quizAttempt.findMany({
            where: { userId },
            select: {
                id: true,
                quizId: true,
                score: true,
                totalQuestions: true,
                status: true,
                finalScore: true,
                reviewerComments: true,
                completedAt: true,
                reviewedAt: true,
                quiz: { select: { title: true, type: true } },
            },
            orderBy: { completedAt: 'desc' },
        });

        res.status(200).json({ status: 'success', data: attempts });
    } catch (error) {
        console.error('getStudentQuizStatus error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch quiz statuses' });
    }
};
