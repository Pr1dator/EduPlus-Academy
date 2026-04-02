import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // Run queries in parallel for efficiency
        const [
            studentCount,
            trainerCount,
            courseCount,
            classCount,
            revenueData
        ] = await Promise.all([
            prisma.user.count({ where: { role: 'STUDENT' } }),
            prisma.user.count({ where: { role: 'TRAINER' } }),
            prisma.course.count({ where: { published: true } }),
            prisma.level.count(),
            prisma.userSubscription.aggregate({
                where: { status: 'ACTIVE' },
                _sum: { price: true }
            })
        ]);

        res.status(200).json({
            status: 'success',
            data: {
                students: studentCount,
                trainers: trainerCount,
                courses: courseCount,
                classes: classCount,
                revenue: revenueData._sum.price || 0,
                // Placeholder trends for now as we don't have historical data snapshots yet
                trends: {
                    students: '+12%',
                    trainers: '+5%',
                    courses: '+3%',
                    revenue: '+22%'
                }
            }
        });
    } catch (error) {
        console.error('Get admin stats error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch administrative statistics' });
    }
};

export const createUser = async (req: Request, res: Response) => {
    try {
        const { fullName, email, password, role, isVerified, phone, groupIds, specializations } = req.body;

        const existing = await prisma.user.findUnique({ where: { email } });
        if (existing) {
            return res.status(400).json({ status: 'error', message: 'Cet email est déjà utilisé' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await prisma.user.create({
            data: {
                fullName,
                email,
                password: hashedPassword,
                role: role as any,
                phone: phone || null,
                isVerified: isVerified || false,
                isPaymentVerified: isVerified || false,
                groups: groupIds?.length > 0 ? {
                    connect: groupIds.map((id: number) => ({ id }))
                } : undefined,
                specializations: role === 'TRAINER' && specializations?.length > 0 ? {
                    create: specializations.map((spec: any) => ({
                        subject: spec.subject || null,
                        language: spec.language || null,
                        languageLevel: spec.languageLevel || null,
                        groups: spec.groupIds?.length > 0 ? {
                            connect: spec.groupIds.map((id: number) => ({ id }))
                        } : undefined
                    }))
                } : undefined
            },
            include: {
                groups: { include: { level: true, pack: true } },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
                },
                subscriptions: { include: { pack: true } }
            }
        });

        const { password: _pw, ...userWithoutPassword } = newUser as Record<string, unknown>;

        res.status(201).json({
            status: 'success',
            message: 'Utilisateur créé avec succès',
            data: userWithoutPassword
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la création de l\'utilisateur' });
    }
};

export const getBIStats = async (req: Request, res: Response) => {
    try {
        const { startDate, endDate, levelId } = req.query;

        const levelIdNum = levelId ? parseInt(levelId as string) : undefined;
        
        // Base filters
        const dateFilter = startDate && endDate ? {
            createdAt: { gte: new Date(startDate as string), lte: new Date(endDate as string) }
        } : {};

        const studentWhere = {
            role: 'STUDENT' as const,
            ...(levelIdNum ? { selectedLevelId: levelIdNum } : {})
        };

        const courseWhere = {
            published: true,
            ...(levelIdNum ? { levelId: levelIdNum } : {})
        };

        const subscriptionWhere = {
            ...dateFilter,
            ...(levelIdNum ? { pack: { groups: { some: { levelId: levelIdNum } } } } : {})
        };

        const liveSessionWhere = {
            ...(levelIdNum ? { group: { levelId: levelIdNum } } : {})
        };

        const testResultWhere = {
            ...(levelIdNum ? { user: { selectedLevelId: levelIdNum } } : {})
        };

        const currentYear = new Date().getFullYear();
        // For the monthly chart, we use the filtered range if provided, otherwise the current year
        const yearStart = startDate ? new Date(startDate as string) : new Date(currentYear, 0, 1);
        const yearEnd = endDate ? new Date(endDate as string) : new Date(currentYear, 11, 31, 23, 59, 59);

        // --- Run all queries in parallel ---
        const [
            totalStudents,
            verifiedStudents,
            studentsWithActiveSubs,
            totalCourses,
            totalEnrollments,
            totalModules,
            totalLessons,
            testScoreAgg,
            totalTestResults,
            totalLiveSessions,
            endedLiveSessions,
            liveSessionsWithRecording,
            totalTrainers,
            totalSubscriptions,
            groupSubCount,
            individualSubCount,
            activeRevenueAgg,
            pendingRevenueAgg,
            totalRevenueAgg,
            subscriptionsByStatus,
            topCourses,
            trainersData,
            allSubscriptions,
        ] = await Promise.all([
            // Students
            prisma.user.count({ where: studentWhere }),
            prisma.user.count({ 
                where: { ...studentWhere, isVerified: true, isPaymentVerified: true } 
            }),
            prisma.user.count({
                where: {
                    ...studentWhere,
                    subscriptions: { some: { status: 'ACTIVE' } }
                }
            }),
            // Courses
            prisma.course.count({ where: courseWhere }),
            prisma.enrollment.count({
                where: levelIdNum ? { course: { levelId: levelIdNum } } : {}
            }),
            prisma.module.count({
                where: levelIdNum ? { course: { levelId: levelIdNum } } : {}
            }),
            prisma.lesson.count({
                where: levelIdNum ? { module: { course: { levelId: levelIdNum } } } : {}
            }),
            // Test scores
            prisma.languageTestResult.aggregate({ 
                where: testResultWhere,
                _avg: { score: true } 
            }),
            prisma.languageTestResult.count({ where: testResultWhere }),
            // Live sessions
            prisma.liveSession.count({ where: liveSessionWhere }),
            prisma.liveSession.count({ where: { ...liveSessionWhere, status: 'ENDED' } }),
            prisma.liveSession.count({ where: { ...liveSessionWhere, recordingUrl: { not: null } } }),
            // Trainers
            prisma.user.count({ 
                where: { 
                    role: 'TRAINER',
                    ...(levelIdNum ? { specializations: { some: { groups: { some: { levelId: levelIdNum } } } } } : {})
                } 
            }),
            // Subscriptions
            prisma.userSubscription.count({ where: subscriptionWhere }),
            prisma.userSubscription.count({ where: { ...subscriptionWhere, type: 'GROUP' } }),
            prisma.userSubscription.count({ where: { ...subscriptionWhere, type: 'INDIVIDUAL' } }),
            prisma.userSubscription.aggregate({ 
                where: { ...subscriptionWhere, status: 'ACTIVE' }, 
                _sum: { price: true } 
            }),
            prisma.userSubscription.aggregate({ 
                where: { ...subscriptionWhere, status: 'PENDING' }, 
                _sum: { price: true } 
            }),
            prisma.userSubscription.aggregate({ 
                where: subscriptionWhere,
                _sum: { price: true } 
            }),
            prisma.userSubscription.groupBy({ 
                by: ['status'], 
                where: subscriptionWhere,
                _count: true, 
                _sum: { price: true } 
            }),
            // Top courses by enrollment
            prisma.course.findMany({
                where: courseWhere,
                include: {
                    author: { select: { fullName: true } },
                    _count: { select: { students: true, modules: true } }
                },
                orderBy: { students: { _count: 'desc' } },
                take: 5
            }),
            // Trainers with stats
            prisma.user.findMany({
                where: { 
                    role: 'TRAINER',
                    ...(levelIdNum ? { specializations: { some: { groups: { some: { levelId: levelIdNum } } } } } : {})
                },
                select: {
                    id: true,
                    fullName: true,
                    courses: {
                        where: courseWhere,
                        select: {
                            id: true,
                            _count: { select: { students: true } }
                        }
                    },
                    trainerSessions: { 
                        where: liveSessionWhere,
                        select: { id: true, status: true } 
                    },
                    specializations: { 
                        where: levelIdNum ? { groups: { some: { levelId: levelIdNum } } } : {},
                        select: { subject: true, language: true } 
                    }
                }
            }),
            // All subscriptions for monthly revenue chart
            prisma.userSubscription.findMany({
                where: {
                    ...subscriptionWhere,
                    status: 'ACTIVE',
                    createdAt: { gte: yearStart, lte: yearEnd }
                },
                select: { price: true, createdAt: true }
            }),
        ]);

        // --- Compute derived stats ---

        // Revenue by month
        const revenueByMonth = Array.from({ length: 12 }, (_, i) => ({
            month: i,
            revenue: 0
        }));
        for (const sub of allSubscriptions) {
            const month = new Date(sub.createdAt).getMonth();
            revenueByMonth[month].revenue += sub.price;
        }

        // Trainer performance
        const trainerStats = trainersData.map(t => {
            const coursesCount = t.courses.length;
            const studentsCount = t.courses.reduce((sum, c) => sum + c._count.students, 0);
            const liveSessionsCount = t.trainerSessions.length;
            const mainSpec = t.specializations.find(s => s.subject) || t.specializations[0];
            const specialization = mainSpec?.subject || mainSpec?.language || 'Non défini';
            return {
                id: t.id,
                name: t.fullName,
                coursesCount,
                studentsCount,
                liveSessionsCount,
                specialization
            };
        }).sort((a, b) => b.studentsCount - a.studentsCount);

        const avgCoursesPerTrainer = totalTrainers > 0
            ? Math.round((totalCourses / totalTrainers) * 10) / 10
            : 0;
        const avgStudentsPerTrainer = totalTrainers > 0
            ? Math.round(trainerStats.reduce((s, t) => s + t.studentsCount, 0) / totalTrainers * 10) / 10
            : 0;

        // Subscription status map
        const statusMap: Record<string, { count: number; revenue: number }> = {};
        for (const s of subscriptionsByStatus) {
            statusMap[s.status] = { count: s._count, revenue: s._sum.price || 0 };
        }

        const avgTestScore = testScoreAgg._avg.score || 0;
        const engagementRate = totalStudents > 0
            ? Math.round((studentsWithActiveSubs / totalStudents) * 1000) / 10
            : 0;
        const verifiedRate = totalStudents > 0
            ? Math.round((verifiedStudents / totalStudents) * 1000) / 10
            : 0;
        const avgEnrollmentsPerStudent = totalStudents > 0
            ? Math.round((totalEnrollments / totalStudents) * 10) / 10
            : 0;
        const replayRate = endedLiveSessions > 0
            ? Math.round((liveSessionsWithRecording / endedLiveSessions) * 1000) / 10
            : 0;

        const groupPercent = totalSubscriptions > 0
            ? Math.round((groupSubCount / totalSubscriptions) * 100)
            : 0;
        const individualPercent = totalSubscriptions > 0
            ? Math.round((individualSubCount / totalSubscriptions) * 100)
            : 0;

        res.status(200).json({
            status: 'success',
            data: {
                pedagogical: {
                    avgTestScore: Math.round(avgTestScore * 10) / 10,
                    totalStudents,
                    verifiedStudents,
                    totalCourses,
                    totalEnrollments,
                    totalModules,
                    totalLessons,
                    totalTestResults,
                    engagementRate,
                    studentsWithActiveSubs,
                },
                studentBehavior: {
                    verifiedRate,
                    avgEnrollmentsPerStudent,
                    liveSessionsTotal: totalLiveSessions,
                    liveSessionsEnded: endedLiveSessions,
                    liveSessionsWithRecording,
                    replayRate,
                    topCourses: topCourses.map((c, i) => ({
                        rank: i + 1,
                        title: c.title,
                        enrollmentCount: c._count.students,
                        modulesCount: c._count.modules,
                        authorName: c.author.fullName,
                    })),
                },
                trainerPerformance: {
                    totalTrainers,
                    avgCoursesPerTrainer,
                    avgStudentsPerTrainer,
                    trainers: trainerStats,
                },
                financial: {
                    totalRevenue: totalRevenueAgg._sum.price || 0,
                    activeRevenue: activeRevenueAgg._sum.price || 0,
                    pendingRevenue: pendingRevenueAgg._sum.price || 0,
                    totalSubscriptions,
                    groupSubscriptions: groupSubCount,
                    individualSubscriptions: individualSubCount,
                    groupPercent,
                    individualPercent,
                    revenueByMonth,
                    subscriptionsByStatus: statusMap,
                },
            }
        });
    } catch (error) {
        console.error('Get BI stats error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch BI analytics' });
    }
};

export const advancedUpdateUser = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const { fullName, email, role, isVerified, phone, groupIds, specializations } = req.body;
        const userId = parseInt(id as string);

        await prisma.$transaction(async (tx) => {
            // 1. Basic User Updates
            await tx.user.update({
                where: { id: userId },
                data: {
                    fullName,
                    email,
                    role: role as any,
                    isVerified,
                    phone: phone !== undefined ? phone : undefined,
                    // Handle groups (mainly for students or global assignment)
                    groups: groupIds ? {
                        set: groupIds.map((gid: number) => ({ id: gid }))
                    } : undefined
                }
            });

            // 2. Specialized Logic for Trainers
            if (role === 'TRAINER' && specializations) {
                // Delete existing specializations to sync
                await tx.trainerSpecialization.deleteMany({
                    where: { trainerId: userId }
                });

                // Create new ones
                for (const spec of specializations) {
                    await tx.trainerSpecialization.create({
                        data: {
                            trainerId: userId,
                            subject: spec.subject || null,
                            language: spec.language || null,
                            languageLevel: spec.languageLevel || null,
                            groups: spec.groupIds ? {
                                connect: spec.groupIds.map((gid: number) => ({ id: gid }))
                            } : undefined
                        }
                    });
                }
            }
        });

        const updatedUser = await prisma.user.findUnique({
            where: { id: userId },
            include: {
                groups: { include: { level: true, pack: true } },
                specializations: {
                    include: { groups: { include: { level: true, pack: true } } }
                },
                subscriptions: { include: { pack: true } }
            }
        });

        res.status(200).json({
            status: 'success',
            message: 'Utilisateur mis à jour avec succès',
            data: updatedUser
        });

    } catch (error) {
        console.error('Advanced update error:', error);
        res.status(500).json({ status: 'error', message: 'Échec de la mise à jour avancée' });
    }
};
