import prisma from './prisma';
import { isLanguageCategory, packNameToLanguageCode, languageCodeToLevelPrefix, languageLevelOrder } from './categoryUtils';

export const getAvailableGroup = async (levelId: number, packId: number) => {
    const groups = await prisma.group.findMany({
        where: { levelId, packId, isIndividual: false },
        include: { _count: { select: { students: true } } },
        orderBy: { name: 'asc' }
    });

    let group = groups.find(g => g._count.students < g.capacity);

    if (!group) {
        const lastGroup = groups[groups.length - 1];
        const nextNum = lastGroup
            ? (parseInt(lastGroup.name.replace('G', '')) || groups.length) + 1
            : 1;

        try {
            group = await prisma.group.create({
                data: {
                    name: `G${nextNum}`,
                    levelId,
                    packId,
                    capacity: 10
                },
                include: { _count: { select: { students: true } } }
            });
        } catch (error: unknown) {
            // Handle race condition: another request created the same group
            const prismaError = error as { code?: string };
            if (prismaError.code === 'P2002') {
                // Re-fetch and find an available group
                const retryGroups = await prisma.group.findMany({
                    where: { levelId, packId, isIndividual: false },
                    include: { _count: { select: { students: true } } },
                    orderBy: { name: 'asc' }
                });
                group = retryGroups.find(g => g._count.students < g.capacity);
                if (!group) {
                    // All groups full after retry — create next numbered group
                    const retryLast = retryGroups[retryGroups.length - 1];
                    const retryNum = retryLast
                        ? (parseInt(retryLast.name.replace('G', '')) || retryGroups.length) + 1
                        : 1;
                    group = await prisma.group.create({
                        data: {
                            name: `G${retryNum}`,
                            levelId,
                            packId,
                            capacity: 10
                        },
                        include: { _count: { select: { students: true } } }
                    });
                }
            } else {
                throw error;
            }
        }
    }

    return group;
};

/**
 * Creates a dedicated individual group (capacity 1) for a student.
 */
export const createIndividualGroup = async (levelId: number, packId: number, userId: number) => {
    const groupName = `IND-${userId}`;

    // Check if already exists (idempotent)
    const existing = await prisma.group.findFirst({
        where: { name: groupName, levelId, packId }
    });
    if (existing) return existing;

    return prisma.group.create({
        data: {
            name: groupName,
            levelId,
            packId,
            capacity: 1,
            isIndividual: true
        }
    });
};

/** True if the user has an INDIVIDUAL subscription for this pack (ACTIVE or PENDING). */
export const userHasIndividualSubscriptionForPack = async (userId: number, packId: number) => {
    const sub = await prisma.userSubscription.findFirst({
        where: {
            userId,
            packId,
            type: 'INDIVIDUAL',
            status: { in: ['ACTIVE', 'PENDING'] }
        }
    });
    return !!sub;
};

/**
 * Assigns a user to the appropriate group for a given pack.
 * Handles both academic packs (uses selectedLevelId) and language packs (uses test result).
 * For INDIVIDUAL subscriptions, creates a solo group (capacity 1, isIndividual: true).
 * Call this after a subscription is activated (Stripe, admin, etc.).
 */
export const assignUserToGroupForPack = async (userId: number, packId: number) => {
    const pack = await prisma.pack.findUnique({ where: { id: packId } });
    if (!pack) return;

    // Determine subscription type (INDIVIDUAL vs GROUP)
    const subscription = await prisma.userSubscription.findFirst({
        where: { userId, packId, status: 'ACTIVE' }
    });
    const isIndividual = subscription?.type === 'INDIVIDUAL';

    if (isLanguageCategory(pack.category)) {
        const langCode = packNameToLanguageCode(pack.name || '');
        if (!langCode) return;

        const testResult = await prisma.languageTestResult.findFirst({
            where: { userId, language: langCode }
        });

        if (!testResult?.assignedLevel) {
            console.log(`User ${userId} hasn't taken ${langCode} test yet — group will be assigned after test`);
            return;
        }

        const levelPrefix = languageCodeToLevelPrefix(langCode);
        const fullLevelName = levelPrefix ? `${levelPrefix} ${testResult.assignedLevel}` : testResult.assignedLevel;

        let levelRecord = await prisma.level.findFirst({
            where: { name: fullLevelName, category: 'Language' }
        });

        if (!levelRecord && levelPrefix) {
            levelRecord = await prisma.level.upsert({
                where: { name: fullLevelName },
                update: { category: 'Language' },
                create: { name: fullLevelName, category: 'Language', order: languageLevelOrder(levelPrefix, testResult.assignedLevel) }
            });
        }

        if (levelRecord) {
            const existingGroup = await prisma.group.findFirst({
                where: { levelId: levelRecord.id, packId, students: { some: { id: userId } } }
            });

            const connectToLanguageGroup = async () => {
                const group = isIndividual
                    ? await createIndividualGroup(levelRecord.id, packId, userId)
                    : await getAvailableGroup(levelRecord.id, packId);
                await prisma.user.update({ where: { id: userId }, data: { groups: { connect: { id: group.id } } } });
                await prisma.group.update({ where: { id: group.id }, data: { currentCount: { increment: 1 } } });
                console.log(`Auto-assigned user ${userId} to ${isIndividual ? 'individual' : 'language'} group ${group.name} (level=${fullLevelName})`);
            };

            if (existingGroup) {
                // Placement test used to always assign a shared group; after payment we must move INDIVIDUAL subs to a 1/1 group.
                if (isIndividual && !existingGroup.isIndividual) {
                    await prisma.user.update({
                        where: { id: userId },
                        data: { groups: { disconnect: { id: existingGroup.id } } }
                    });
                    await prisma.group.update({
                        where: { id: existingGroup.id },
                        data: { currentCount: { decrement: 1 } }
                    });
                    await connectToLanguageGroup();
                }
            } else {
                await connectToLanguageGroup();
            }

            const currentUser = await prisma.user.findUnique({ where: { id: userId }, select: { selectedLevelId: true, studentGoal: true } });
            if (currentUser && (!currentUser.selectedLevelId || currentUser.studentGoal === 'LANGUAGES')) {
                await prisma.user.update({ where: { id: userId }, data: { selectedLevelId: levelRecord.id } });
            }
        }
    } else {
        const student = await prisma.user.findUnique({ where: { id: userId }, select: { selectedLevelId: true } });
        if (student?.selectedLevelId) {
            const alreadyInGroup = await prisma.group.findFirst({
                where: { levelId: student.selectedLevelId, packId, students: { some: { id: userId } } }
            });
            if (!alreadyInGroup) {
                const group = isIndividual
                    ? await createIndividualGroup(student.selectedLevelId, packId, userId)
                    : await getAvailableGroup(student.selectedLevelId, packId);
                await prisma.user.update({ where: { id: userId }, data: { groups: { connect: { id: group.id } } } });
                await prisma.group.update({ where: { id: group.id }, data: { currentCount: { increment: 1 } } });
                console.log(`Auto-assigned user ${userId} to ${isIndividual ? 'individual' : 'academic'} group ${group.name} (level=${student.selectedLevelId}, pack=${packId})`);
            }
        }
    }
};
