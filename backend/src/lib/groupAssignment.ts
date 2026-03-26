import prisma from './prisma';

export const getAvailableGroup = async (levelId: number, packId: number) => {
    const groups = await prisma.group.findMany({
        where: { levelId, packId },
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
                    where: { levelId, packId },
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
