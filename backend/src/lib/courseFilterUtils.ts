import prisma from './prisma';
import { LANGUAGE_CATEGORIES } from './categoryUtils';

/**
 * Generate subject/language aliases for flexible matching.
 * Centralised here instead of being duplicated in 6+ places.
 */
export const getSubjectAliases = (sub: string): string[] => {
    const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
    const s = sub.toLowerCase();

    // Academic subjects
    if (s.includes('math')) results.push('Mathématiques', 'Math', 'math', 'Maths', 'maths');
    if (s.includes('phys') || s.includes('chimie')) results.push('Physique-Chimie', 'Physique', 'physique', 'Chimie', 'chimie');
    if (s.includes('svt')) results.push('SVT', 'svt', 'Svt', 'Science', 'Sciences');
    if (s.includes('philo')) results.push('Philosophie', 'philosophie', 'PHILOSOPHIE', 'Philo', 'philo');

    // Language mappings
    if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
    if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
    if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
    if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
    if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');

    return [...new Set(results)];
};

/**
 * Build the Prisma `where` clause for filtering courses a student can access,
 * based on their active subscriptions, groups, and language test results.
 *
 * Replaces the duplicated logic that was in:
 * - user.controller.ts (getStudentStats, getStudentProgression, getRecommendations)
 * - course.controller.ts (getStudentCourseWhereClause)
 * - aiChat.controller.ts (getMyCourses)
 */
export const buildStudentCourseFilter = async (userId: number): Promise<{ where: any; hasFilters: boolean }> => {
    // 1. Get active subscriptions
    const activeSubscriptions = await prisma.userSubscription.findMany({
        where: { userId, status: 'ACTIVE' },
        include: { pack: true }
    });

    // 2. Academic subjects the student has paid for
    const subscribedAcademicSubjects = activeSubscriptions
        .filter(s => !LANGUAGE_CATEGORIES.includes(s.pack.category))
        .map(s => s.pack.name);

    const subjectFilters = subscribedAcademicSubjects.flatMap(getSubjectAliases);

    // 3. Languages the student has paid for
    const subscribedLanguages = activeSubscriptions
        .filter(s => LANGUAGE_CATEGORIES.includes(s.pack.category))
        .map(s => s.pack.name.replace('Pack ', '').trim());
    const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

    // 4. Get language test results
    const testResults = await prisma.languageTestResult.findMany({
        where: { userId }
    });

    // 5. Build language conditions (Subscription + Test result required)
    const levelHierarchy = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
    const languageConditions = testResults
        .filter(tr => subscribedLanguageAliases.includes(tr.language))
        .map(tr => {
            const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : levelHierarchy;
            return {
                category: { in: LANGUAGE_CATEGORIES },
                language: { in: getSubjectAliases(tr.language) },
                languageLevel: { in: accessibleLevels as any }
            };
        });

    // 6. Get student groups/levels
    const activePackIds = activeSubscriptions.map(s => s.packId);
    const studentGroups = await prisma.group.findMany({
        where: {
            students: { some: { id: userId } },
            OR: [
                { packId: { in: activePackIds } },
                { packId: null }
            ]
        },
        select: { levelId: true, id: true }
    });
    const studentLevelIds = studentGroups.map(g => g.levelId);
    const studentGroupIds = studentGroups.map(g => g.id);

    const hasFilters = subjectFilters.length > 0 || languageConditions.length > 0;

    if (!hasFilters) {
        return { where: { published: true, id: -1 }, hasFilters: false };
    }

    const academicOrPackMatch: any[] = [
        // Academic path: Level/Group match AND Subject match
        {
            levelId: { in: studentLevelIds },
            subject: { in: subjectFilters },
            OR: [
                { groups: { none: {} } },
                { groups: { some: { id: { in: studentGroupIds } } } }
            ]
        },
    ];
    if (activePackIds.length > 0) {
        // Bac Français & autres packs dédiés : accès par pack souscrit même si libellé sujet diffère
        academicOrPackMatch.push({
            packId: { in: activePackIds },
            OR: [
                { groups: { none: {} } },
                { groups: { some: { id: { in: studentGroupIds } } } }
            ]
        });
    }

    return {
        where: {
            published: true,
            OR: [
                ...academicOrPackMatch,
                // Language path: Subscription + Placement match
                ...languageConditions
            ]
        },
        hasFilters: true
    };
};
