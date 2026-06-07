import { Request, Response } from 'express';
import prisma from '../lib/prisma';
import bcrypt from 'bcrypt';

export const getDashboardStats = async (req: Request, res: Response) => {
    try {
        // Run queries in parallel for efficiency
        const currentYear = new Date().getFullYear();
        const yearStart = new Date(currentYear, 0, 1);
        const yearEnd = new Date(currentYear, 11, 31, 23, 59, 59);

        // Run queries in parallel for efficiency
        const [
            studentCount,
            trainerCount,
            courseCount,
            classCount,
            activeRevenueData,
            monthlyRevenueData,
            topCoursesData
        ] = await Promise.all([
            prisma.user.count({ where: { role: 'STUDENT' } }),
            prisma.user.count({ where: { role: 'TRAINER' } }),
            prisma.course.count({ where: { published: true } }),
            prisma.level.count(),
            prisma.userSubscription.aggregate({
                where: { status: 'ACTIVE' },
                _sum: { price: true }
            }),
            prisma.userSubscription.findMany({
                where: { 
                    status: 'ACTIVE', 
                    createdAt: { gte: yearStart, lte: yearEnd } 
                },
                select: { price: true, createdAt: true }
            }),
            prisma.course.findMany({
                where: { published: true },
                select: {
                    id: true,
                    title: true,
                    category: true,
                    _count: { select: { students: true } }
                },
                orderBy: { students: { _count: 'desc' } },
                take: 5
            })
        ]);

        // Process monthly revenue
        const monthlyRevenue = Array.from({ length: 12 }, (_, i) => ({ month: i, revenue: 0 }));
        monthlyRevenueData.forEach(sub => {
            const month = new Date(sub.createdAt).getMonth();
            monthlyRevenue[month].revenue += sub.price;
        });

        res.status(200).json({
            status: 'success',
            data: {
                students: studentCount,
                trainers: trainerCount,
                courses: courseCount,
                classes: classCount,
                revenue: activeRevenueData._sum.price || 0,
                revenueByMonth: monthlyRevenue,
                topCourses: topCoursesData.map(c => ({
                    id: c.id,
                    title: c.title,
                    category: c.category,
                    enrollments: c._count.students
                })),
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
        const { fullName, email, password, role, isVerified, isSuspended, phone, groupIds, specializations } = req.body;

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
                isSuspended: isSuspended || false,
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

        const studentBaseFilter = levelIdNum ? {
            OR: [
                { selectedLevelId: levelIdNum },
                { groups: { some: { levelId: levelIdNum } } }
            ]
        } : {};

        const studentWhere = {
            role: 'STUDENT' as const,
            ...studentBaseFilter,
            ...(startDate || endDate ? {
                createdAt: {
                    ...(startDate ? { gte: new Date(startDate as string) } : {}),
                    ...(endDate ? { lte: new Date(endDate as string) } : {})
                }
            } : {})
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
            ...(levelIdNum ? { group: { levelId: levelIdNum } } : {}),
            ...(startDate && endDate ? { 
                OR: [
                    { scheduledAt: { gte: new Date(startDate as string), lte: new Date(endDate as string) } },
                    { startedAt: { gte: new Date(startDate as string), lte: new Date(endDate as string) } }
                ]
            } : {})
        };

        const testResultWhere = {
            ...(levelIdNum ? { user: studentBaseFilter } : {}),
            ...(startDate || endDate ? {
                createdAt: {
                    ...(startDate ? { gte: new Date(startDate as string) } : {}),
                    ...(endDate ? { lte: new Date(endDate as string) } : {})
                }
            } : {})
        };

        const currentYear = new Date().getFullYear();
        // For the monthly chart, we use the filtered range if provided, otherwise the current year
        const yearStart = startDate ? new Date(startDate as string) : new Date(currentYear, 0, 1);
        const yearEnd = endDate ? new Date(endDate as string) : new Date(currentYear, 11, 31, 23, 59, 59);

        // --- Run all queries in parallel ---
        const [
            totalStudents,              // 0
            verifiedStudents,           // 1
            studentsWithActiveSubs,     // 2
            totalCourses,               // 3
            totalEnrollments,           // 4
            totalModules,               // 5
            testScoreAgg,               // 6
            totalTestResults,           // 7
            totalLiveSessions,          // 8
            endedLiveSessions,          // 9
            liveSessionsWithRecording,    // 10
            totalTrainers,              // 11
            totalSubscriptions,         // 12
            groupSubCount,              // 13
            individualSubCount,         // 14
            activeRevenueAgg,           // 15
            pendingRevenueAgg,          // 16
            totalRevenueAgg,            // 17
            subscriptionsStatusAgg,      // 18
            trainersData,               // 19
            allSubscriptions,           // 20
            topPacksData,               // 21
            studentLocations,           // 22
        ] = await Promise.all([
            // Students
            prisma.user.count({ where: studentWhere }),
            prisma.user.count({ where: { ...studentWhere, isVerified: true, isPaymentVerified: true } }),
            prisma.user.count({ where: { ...studentWhere, subscriptions: { some: { status: 'ACTIVE' } } } }),
            
            // Courses & Pedagogical
            prisma.course.count({ where: courseWhere }),
            prisma.enrollment.count({
                where: {
                    ...(levelIdNum ? { course: { levelId: levelIdNum } } : {}),
                    ...(startDate || endDate ? {
                        enrolledAt: {
                            ...(startDate ? { gte: new Date(startDate as string) } : {}),
                            ...(endDate ? { lte: new Date(endDate as string) } : {})
                        }
                    } : {})
                }
            }),
            prisma.module.count({ where: levelIdNum ? { course: { levelId: levelIdNum } } : {} }),
            prisma.languageTestResult.aggregate({ where: testResultWhere, _avg: { score: true } }),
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

            // Subscriptions & Financial
            prisma.userSubscription.count({ where: subscriptionWhere }),
            prisma.userSubscription.count({ where: { ...subscriptionWhere, type: 'GROUP' } }),
            prisma.userSubscription.count({ where: { ...subscriptionWhere, type: 'INDIVIDUAL' } }),
            prisma.userSubscription.aggregate({ where: { ...subscriptionWhere, status: 'ACTIVE' }, _sum: { price: true } }),
            prisma.userSubscription.aggregate({ where: { ...subscriptionWhere, status: 'PENDING' }, _sum: { price: true } }),
            prisma.userSubscription.aggregate({ where: subscriptionWhere, _sum: { price: true } }),
            prisma.userSubscription.groupBy({ by: ['status'], where: subscriptionWhere, _count: true, _sum: { price: true } }),

            // Trainers with stats
            prisma.user.findMany({
                where: { 
                    role: 'TRAINER',
                    ...(levelIdNum ? { specializations: { some: { groups: { some: { levelId: levelIdNum } } } } } : {})
                },
                select: {
                    id: true, fullName: true,
                    courses: { where: courseWhere, select: { id: true, _count: { select: { students: true } } } },
                    trainerSessions: { where: liveSessionWhere, select: { id: true, status: true } },
                    specializations: { where: levelIdNum ? { groups: { some: { levelId: levelIdNum } } } : {}, select: { subject: true, language: true } }
                }
            }),

            // Monthly revenue
            prisma.userSubscription.findMany({
                where: { ...subscriptionWhere, status: 'ACTIVE', createdAt: { gte: yearStart, lte: yearEnd } },
                select: { price: true, createdAt: true }
            }),

            // Top packs
            prisma.pack.findMany({
                include: { subscriptions: { where: subscriptionWhere, select: { price: true, status: true } } }
            }),

            // Student Locations (New)
            prisma.user.groupBy({
                by: ['address'],
                where: { ...studentWhere, address: { not: null } },
                _count: { address: true },
                orderBy: { _count: { address: 'desc' } }
            })
        ]);

        // --- Computations ---
        const revenueByMonth = Array.from({ length: 12 }, (_, i) => ({ month: i, revenue: 0 }));
        for (const sub of allSubscriptions) {
            const month = new Date(sub.createdAt).getMonth();
            revenueByMonth[month].revenue += sub.price;
        }

        const trainerStats = trainersData.map(t => {
            const studentsCount = t.courses.reduce((sum, c) => sum + c._count.students, 0);
            const mainSpec = t.specializations.find(s => s.subject) || t.specializations[0];
            return {
                id: t.id,
                name: t.fullName,
                coursesCount: t.courses.length,
                studentsCount,
                liveSessionsCount: t.trainerSessions.length,
                specialization: mainSpec?.subject || mainSpec?.language || 'Non défini'
            };
        }).sort((a, b) => b.studentsCount - a.studentsCount);

        const statusMap: Record<string, { count: number; revenue: number }> = {};
        for (const s of subscriptionsStatusAgg) {
            statusMap[s.status] = { count: s._count, revenue: s._sum.price || 0 };
        }

        const platformActiveRevenue = activeRevenueAgg._sum.price || 0;
        const topPacks = topPacksData.map(p => {
            const packActiveRevenue = p.subscriptions.filter(s => s.status === 'ACTIVE').reduce((sum, s) => sum + s.price, 0);
            return {
                id: p.id,
                name: p.name,
                category: p.category,
                price: p.price,
                salesCount: p.subscriptions.length,
                revenue: p.subscriptions.reduce((sum, s) => sum + s.price, 0),
                activeRevenue: packActiveRevenue,
                percentOfTotal: platformActiveRevenue > 0 ? Math.round((packActiveRevenue / platformActiveRevenue) * 1000) / 10 : 0
            };
        }).sort((a, b) => b.salesCount - a.salesCount).slice(0, 5);

        res.status(200).json({
            status: 'success',
            data: {
                pedagogical: {
                    avgTestScore: Math.round((testScoreAgg._avg.score || 0) * 10) / 10,
                    totalStudents,
                    verifiedStudents,
                    totalCourses,
                    totalEnrollments,
                    totalModules,
                    totalTestResults,
                    engagementRate: totalStudents > 0 ? Math.round((studentsWithActiveSubs / totalStudents) * 1000) / 10 : 0,
                    studentsWithActiveSubs,
                },
                studentBehavior: {
                    verifiedRate: totalStudents > 0 ? Math.round((verifiedStudents / totalStudents) * 1000) / 10 : 0,
                    liveSessionsTotal: totalLiveSessions,
                    liveSessionsEnded: endedLiveSessions,
                    liveSessionsWithRecording,
                    locations: studentLocations.map(l => ({
                        name: l.address,
                        count: l._count.address
                    })),
                },
                trainerPerformance: {
                    totalTrainers,
                    avgCoursesPerTrainer: totalTrainers > 0 ? Math.round((totalCourses / totalTrainers) * 10) / 10 : 0,
                    avgStudentsPerTrainer: totalTrainers > 0 ? Math.round(trainerStats.reduce((s, t) => s + t.studentsCount, 0) / totalTrainers * 10) / 10 : 0,
                    trainers: trainerStats,
                },
                financial: {
                    totalRevenue: totalRevenueAgg._sum.price || 0,
                    activeRevenue: activeRevenueAgg._sum.price || 0,
                    pendingRevenue: pendingRevenueAgg._sum.price || 0,
                    totalSubscriptions,
                    groupSubscriptions: groupSubCount,
                    individualSubscriptions: individualSubCount,
                    groupPercent: totalSubscriptions > 0 ? Math.round((groupSubCount / totalSubscriptions) * 100) : 0,
                    individualPercent: totalSubscriptions > 0 ? Math.round((individualSubCount / totalSubscriptions) * 100) : 0,
                    revenueByMonth,
                    subscriptionsByStatus: statusMap,
                    topPacks,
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
        const { fullName, email, role, isVerified, isSuspended, phone, groupIds, specializations } = req.body;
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
                    // Keep isPaymentVerified in sync with isVerified
                    isPaymentVerified: isVerified !== undefined ? isVerified : undefined,
                    isSuspended: isSuspended !== undefined ? isSuspended : undefined,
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
