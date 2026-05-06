import prisma from './prisma';
import { getIO } from '../socket';

// ═══════════════════════════════════════════════
// LEVELS & XP THRESHOLDS
// ═══════════════════════════════════════════════
export const LEVELS = [
    { name: 'Débutant', icon: '🌱', minXp: 0, maxXp: 99 },
    { name: 'Apprenti', icon: '📘', minXp: 100, maxXp: 299 },
    { name: 'Explorateur', icon: '🧭', minXp: 300, maxXp: 599 },
    { name: 'Savant', icon: '🎓', minXp: 600, maxXp: 999 },
    { name: 'Expert', icon: '💎', minXp: 1000, maxXp: 1999 },
    { name: 'Maître', icon: '👑', minXp: 2000, maxXp: Infinity },
];

export const XP_REWARDS = {
    LESSON_COMPLETE: 10,
    COURSE_COMPLETE: 50,
    QUIZ_PASS: 25,
    QUIZ_PERFECT: 15,
    STREAK_BONUS: 5,
};

// ═══════════════════════════════════════════════
// TYPES & INTERFACES
// ═══════════════════════════════════════════════
export interface AchievementData {
    key: string;
    title: string;
    icon: string;
    xpReward: number;
}

// ═══════════════════════════════════════════════
// ACHIEVEMENT DEFINITIONS
// ═══════════════════════════════════════════════
const ACHIEVEMENT_DEFS = [
    { key: 'FIRST_LESSON', title: 'Premier Pas', description: 'Compléter votre première leçon', icon: '🌟', xpReward: 10, category: 'LESSONS', threshold: 1 },
    { key: 'LESSON_10', title: 'Lecteur Assidu', description: 'Compléter 10 leçons', icon: '📚', xpReward: 25, category: 'LESSONS', threshold: 10 },
    { key: 'LESSON_25', title: 'Dévoreur de Savoir', description: 'Compléter 25 leçons', icon: '📖', xpReward: 40, category: 'LESSONS', threshold: 25 },
    { key: 'LESSON_50', title: 'Encyclopédiste', description: 'Compléter 50 leçons', icon: '🏛️', xpReward: 75, category: 'LESSONS', threshold: 50 },
    { key: 'FIRST_COURSE', title: 'Maître du Cours', description: 'Terminer votre premier cours entier', icon: '🏆', xpReward: 50, category: 'COURSES', threshold: 1 },
    { key: 'COURSE_3', title: 'Étudiant Modèle', description: 'Terminer 3 cours', icon: '🎓', xpReward: 75, category: 'COURSES', threshold: 3 },
    { key: 'COURSE_5', title: 'Champion Académique', description: 'Terminer 5 cours', icon: '👑', xpReward: 100, category: 'COURSES', threshold: 5 },
    { key: 'QUIZ_FIRST', title: 'Première Épreuve', description: 'Compléter votre premier quiz', icon: '✅', xpReward: 15, category: 'QUIZZES', threshold: 1 },
    { key: 'QUIZ_5', title: 'Examinateur', description: 'Compléter 5 quiz', icon: '📝', xpReward: 40, category: 'QUIZZES', threshold: 5 },
    { key: 'QUIZ_ACE', title: 'Génie du Quiz', description: 'Obtenir un score parfait (100%)', icon: '🧠', xpReward: 30, category: 'QUIZZES', threshold: 1 },
    { key: 'STREAK_3', title: 'Série en Feu', description: 'Maintenir une série de 3 jours', icon: '🔥', xpReward: 20, category: 'STREAKS', threshold: 3 },
    { key: 'STREAK_7', title: 'Semaine Parfaite', description: 'Maintenir une série de 7 jours', icon: '💪', xpReward: 50, category: 'STREAKS', threshold: 7 },
    { key: 'STREAK_30', title: 'Imbattable', description: 'Maintenir une série de 30 jours', icon: '⚡', xpReward: 100, category: 'STREAKS', threshold: 30 },
    { key: 'XP_100', title: 'Étoile Montante', description: 'Atteindre 100 XP', icon: '⭐', xpReward: 0, category: 'XP', threshold: 100 },
    { key: 'XP_500', title: 'Diamant Brut', description: 'Atteindre 500 XP', icon: '💎', xpReward: 0, category: 'XP', threshold: 500 },
    { key: 'XP_1000', title: 'Légende', description: 'Atteindre 1000 XP', icon: '🏅', xpReward: 0, category: 'XP', threshold: 1000 },
];

// ═══════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════
export function getLevelForXp(xp: number) {
    for (let i = LEVELS.length - 1; i >= 0; i--) {
        if (xp >= LEVELS[i].minXp) return LEVELS[i];
    }
    return LEVELS[0];
}

export function getNextLevel(xp: number) {
    const current = getLevelForXp(xp);
    const idx = LEVELS.indexOf(current);
    return idx < LEVELS.length - 1 ? LEVELS[idx + 1] : null;
}

function isSameDay(d1: Date, d2: Date): boolean {
    return d1.getUTCFullYear() === d2.getUTCFullYear()
        && d1.getUTCMonth() === d2.getUTCMonth()
        && d1.getUTCDate() === d2.getUTCDate();
}

function isYesterday(d1: Date, today: Date): boolean {
    const yesterday = new Date(today);
    yesterday.setUTCDate(yesterday.getUTCDate() - 1);
    return isSameDay(d1, yesterday);
}

// ═══════════════════════════════════════════════
// CORE FUNCTIONS
// ═══════════════════════════════════════════════

export async function ensureAchievementsSeeded() {
    const count = await prisma.achievement.count();
    if (count >= ACHIEVEMENT_DEFS.length) return;

    for (const def of ACHIEVEMENT_DEFS) {
        await prisma.achievement.upsert({
            where: { key: def.key },
            update: { title: def.title, description: def.description, icon: def.icon, xpReward: def.xpReward, category: def.category, threshold: def.threshold },
            create: def,
        });
    }
}

export async function getOrCreateGamification(userId: number) {
    let gam = await prisma.userGamification.findUnique({ where: { userId } });
    if (!gam) {
        // Verify user exists before creating to avoid FK constraint violation
        const userExists = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } });
        if (!userExists) {
            throw new Error(`User with id ${userId} does not exist`);
        }
        gam = await prisma.userGamification.create({ data: { userId } });
    }
    return gam;
}

async function awardXP(userId: number, amount: number): Promise<number> {
    if (amount <= 0) return 0;
    const gam = await prisma.userGamification.update({
        where: { userId },
        data: { totalXp: { increment: amount } },
    });
    return gam.totalXp;
}

async function updateStreak(userId: number): Promise<{ currentStreak: number; streakBonusXp: number }> {
    const gam = await getOrCreateGamification(userId);
    const now = new Date();
    let newStreak = gam.currentStreak;
    let bonusXp = 0;

    if (gam.lastActiveDate) {
        if (isSameDay(gam.lastActiveDate, now)) {
            // Already active today — no streak change
            return { currentStreak: newStreak, streakBonusXp: 0 };
        } else if (isYesterday(gam.lastActiveDate, now)) {
            // Consecutive day
            newStreak += 1;
            bonusXp = XP_REWARDS.STREAK_BONUS;
        } else {
            // Streak broken
            newStreak = 1;
        }
    } else {
        newStreak = 1;
    }

    const longestStreak = Math.max(gam.longestStreak, newStreak);
    await prisma.userGamification.update({
        where: { userId },
        data: { currentStreak: newStreak, longestStreak, lastActiveDate: now },
    });

    if (bonusXp > 0) {
        await awardXP(userId, bonusXp);
    }

    return { currentStreak: newStreak, streakBonusXp: bonusXp };
}

async function checkAndUnlockAchievements(userId: number): Promise<AchievementData[]> {
    await ensureAchievementsSeeded();

    const gam = await getOrCreateGamification(userId);
    const allAchievements = await prisma.achievement.findMany();
    const userAchievements = await prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true },
    });
    const unlockedIds = new Set(userAchievements.map(ua => ua.achievementId));

    const newlyUnlocked: AchievementData[] = [];

    for (const achievement of allAchievements) {
        if (unlockedIds.has(achievement.id)) continue;

        let shouldUnlock = false;

        switch (achievement.category) {
            case 'LESSONS':
                shouldUnlock = gam.lessonsCompleted >= achievement.threshold;
                break;
            case 'COURSES':
                shouldUnlock = gam.coursesCompleted >= achievement.threshold;
                break;
            case 'QUIZZES':
                if (achievement.key === 'QUIZ_ACE') {
                    // Special: checked via onQuizCompleted flag
                    // Already handled in onQuizCompleted
                    continue;
                }
                shouldUnlock = gam.quizzesCompleted >= achievement.threshold;
                break;
            case 'STREAKS':
                shouldUnlock = gam.currentStreak >= achievement.threshold;
                break;
            case 'XP':
                shouldUnlock = gam.totalXp >= achievement.threshold;
                break;
        }

        if (shouldUnlock) {
            await prisma.userAchievement.create({
                data: { userId, achievementId: achievement.id },
            });
            if (achievement.xpReward > 0) {
                await awardXP(userId, achievement.xpReward);
            }
            newlyUnlocked.push({
                key: achievement.key,
                title: achievement.title,
                icon: achievement.icon,
                xpReward: achievement.xpReward,
            });
        }
    }

    return newlyUnlocked;
}

// ═══════════════════════════════════════════════
// EVENT HANDLERS
// ═══════════════════════════════════════════════

export async function onLessonCompleted(userId: number) {
    const gam = await getOrCreateGamification(userId);

    // Increment lesson count
    await prisma.userGamification.update({
        where: { userId },
        data: { lessonsCompleted: gam.lessonsCompleted + 1 },
    });

    // Award XP
    let xpEarned = XP_REWARDS.LESSON_COMPLETE;
    await awardXP(userId, xpEarned);

    // Update streak
    const streak = await updateStreak(userId);
    xpEarned += streak.streakBonusXp;

    // Check achievements
    const newAchievements = await checkAndUnlockAchievements(userId);
    const achievementXp = newAchievements.reduce((sum, a) => sum + a.xpReward, 0);
    xpEarned += achievementXp;

    // Notify client via socket
    try {
        const io = getIO();
        io.to(`user_${userId}`).emit('gamification_update', {
            type: 'LESSON_COMPLETE',
            xpEarned,
            currentStreak: streak.currentStreak
        });
    } catch { /* silent */ }

    return { xpEarned, newAchievements, currentStreak: streak.currentStreak };
}

export async function onCourseCompleted(userId: number) {
    const gam = await getOrCreateGamification(userId);

    // Increment course count
    await prisma.userGamification.update({
        where: { userId },
        data: { coursesCompleted: gam.coursesCompleted + 1 },
    });

    // Award XP
    let xpEarned = XP_REWARDS.COURSE_COMPLETE;
    await awardXP(userId, xpEarned);

    // Check achievements
    const newAchievements = await checkAndUnlockAchievements(userId);
    const achievementXp = newAchievements.reduce((sum, a) => sum + a.xpReward, 0);
    xpEarned += achievementXp;

    // Notify client via socket
    try {
        const io = getIO();
        io.to(`user_${userId}`).emit('gamification_update', {
            type: 'COURSE_COMPLETE',
            xpEarned
        });
    } catch { /* silent */ }

    return { xpEarned, newAchievements };
}

export async function onQuizCompleted(userId: number, score: number, totalQuestions: number) {
    const gam = await getOrCreateGamification(userId);
    const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = percentage >= 70;

    // Increment quiz count
    await prisma.userGamification.update({
        where: { userId },
        data: { quizzesCompleted: gam.quizzesCompleted + 1 },
    });

    let xpEarned = 0;

    if (passed) {
        xpEarned += XP_REWARDS.QUIZ_PASS;
        await awardXP(userId, XP_REWARDS.QUIZ_PASS);
    }

    if (percentage === 100) {
        xpEarned += XP_REWARDS.QUIZ_PERFECT;
        await awardXP(userId, XP_REWARDS.QUIZ_PERFECT);

        // Unlock QUIZ_ACE achievement
        await ensureAchievementsSeeded();
        const aceAchievement = await prisma.achievement.findUnique({ where: { key: 'QUIZ_ACE' } });
        if (aceAchievement) {
            const existing = await prisma.userAchievement.findUnique({
                where: { userId_achievementId: { userId, achievementId: aceAchievement.id } },
            });
            if (!existing) {
                await prisma.userAchievement.create({
                    data: { userId, achievementId: aceAchievement.id },
                });
                if (aceAchievement.xpReward > 0) {
                    await awardXP(userId, aceAchievement.xpReward);
                    xpEarned += aceAchievement.xpReward;
                }
            }
        }
    }

    // Update streak
    const streak = await updateStreak(userId);
    xpEarned += streak.streakBonusXp;

    // Check other achievements
    const newAchievements = await checkAndUnlockAchievements(userId);
    const achievementXp = newAchievements.reduce((sum, a) => sum + a.xpReward, 0);
    xpEarned += achievementXp;

    return { xpEarned, newAchievements, passed, percentage };
}

// ═══════════════════════════════════════════════
// PROFILE
// ═══════════════════════════════════════════════

export async function getGamificationProfile(userId: number) {
    await ensureAchievementsSeeded();
    
    // Track daily login by updating streak when profile is fetched
    await updateStreak(userId);

    const gam = await getOrCreateGamification(userId);

    const level = getLevelForXp(gam.totalXp);
    const next = getNextLevel(gam.totalXp);
    const progressPercent = next
        ? Math.round(((gam.totalXp - level.minXp) / (next.minXp - level.minXp)) * 100)
        : 100;

    // Get all achievements with unlock status
    const allAchievements = await prisma.achievement.findMany({ orderBy: { id: 'asc' } });
    const userAchievements = await prisma.userAchievement.findMany({
        where: { userId },
        select: { achievementId: true, unlockedAt: true },
    });
    const unlockedMap = new Map(userAchievements.map(ua => [ua.achievementId, ua.unlockedAt]));

    const achievements = allAchievements.map(a => ({
        id: a.id,
        key: a.key,
        title: a.title,
        description: a.description,
        icon: a.icon,
        xpReward: a.xpReward,
        category: a.category,
        isUnlocked: unlockedMap.has(a.id),
        unlockedAt: unlockedMap.get(a.id) || null,
    }));

    const recentAchievements = achievements
        .filter(a => a.isUnlocked)
        .sort((a, b) => new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime())
        .slice(0, 5);

    return {
        totalXp: gam.totalXp,
        level: { name: level.name, icon: level.icon, minXp: level.minXp, maxXp: level.maxXp },
        nextLevel: next ? { name: next.name, icon: next.icon, minXp: next.minXp } : null,
        progressPercent,
        currentStreak: gam.currentStreak,
        longestStreak: gam.longestStreak,
        lessonsCompleted: gam.lessonsCompleted,
        coursesCompleted: gam.coursesCompleted,
        quizzesCompleted: gam.quizzesCompleted,
        achievements,
        recentAchievements,
    };
}

// ═══════════════════════════════════════════════
// LEADERBOARD (Group-Filtered)
// ═══════════════════════════════════════════════

export async function getUserGroups(userId: number) {
    const groups = await prisma.group.findMany({
        where: { students: { some: { id: userId } } },
        include: {
            level: { select: { name: true, category: true } },
            pack: { select: { id: true, name: true, category: true } },
            _count: { select: { students: true } },
        },
    });

    return groups.map(g => ({
        id: g.id,
        name: g.name,
        levelName: g.level?.name || '',
        levelCategory: g.level?.category || '',
        packName: g.pack?.name || '',
        packCategory: g.pack?.category || '',
        studentCount: g._count.students,
        label: `${g.pack?.name || g.level?.name || ''} – ${g.name}`,
    }));
}

export async function getLeaderboard(userId: number, limit: number = 10, groupId?: number) {
    // 1. Get the set of student IDs to include
    let studentIdSet: Set<number>;

    if (groupId) {
        // Only students in the specified group
        const group = await prisma.group.findUnique({
            where: { id: groupId },
            include: { students: { select: { id: true } } },
        });
        studentIdSet = group
            ? new Set(group.students.map(s => s.id))
            : new Set<number>();
    } else {
        // No group filter → collect ALL classmates from the user's own groups
        const userGroups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            include: { students: { select: { id: true } } },
        });
        studentIdSet = new Set<number>();
        for (const g of userGroups) {
            for (const s of g.students) {
                studentIdSet.add(s.id);
            }
        }
        // If the user has no groups at all, return empty leaderboard
        if (studentIdSet.size === 0) {
            return { topN: [], userRank: null, totalParticipants: 0, percentile: 0, userContext: null };
        }
    }

    // 2. Fetch all gamification data ordered by XP
    const allRanked = await prisma.userGamification.findMany({
        orderBy: { totalXp: 'desc' },
        include: {
            user: {
                select: {
                    id: true,
                    fullName: true,
                    avatar: true,
                    role: true,
                },
            },
        },
    });

    // 3. Filter to target students (only classmates in user's groups)
    const studentRanked = allRanked.filter(g => {
        if (g.user.role !== 'STUDENT') return false;
        if (!studentIdSet.has(g.user.id)) return false;
        return true;
    });

    // 4. Build ranked entries helper
    const buildEntry = (entry: typeof studentRanked[0], rank: number) => {
        const level = getLevelForXp(entry.totalXp);
        return {
            rank,
            userId: entry.user.id,
            fullName: entry.user.fullName,
            avatar: entry.user.avatar,
            totalXp: entry.totalXp,
            currentStreak: entry.currentStreak,
            lessonsCompleted: entry.lessonsCompleted,
            level: { name: level.name, icon: level.icon },
            isCurrentUser: entry.user.id === userId,
        };
    };

    // 5. Build top N
    const topN = studentRanked.slice(0, limit).map((entry, index) => buildEntry(entry, index + 1));

    // 6. User's position
    const userIndex = studentRanked.findIndex(g => g.user.id === userId);
    const userRank = userIndex >= 0 ? userIndex + 1 : null;
    const totalParticipants = studentRanked.length;
    const percentile = userRank && totalParticipants > 0
        ? Math.round(((totalParticipants - userRank) / totalParticipants) * 100)
        : 0;

    // 7. User context if NOT in top N
    let userContext = null;
    if (userRank && userRank > limit) {
        const nearby: any[] = [];
        if (userIndex > 0) {
            nearby.push(buildEntry(studentRanked[userIndex - 1], userIndex));
        }
        nearby.push(buildEntry(studentRanked[userIndex], userRank));
        if (userIndex < studentRanked.length - 1) {
            nearby.push(buildEntry(studentRanked[userIndex + 1], userRank + 1));
        }
        userContext = nearby;
    }

    return {
        topN,
        userRank,
        totalParticipants,
        percentile,
        userContext,
    };
}
