export interface Achievement {
    key: string;
    title: string;
    icon: string;
    xpReward: number;
}

export interface UserGamificationProfile {
    totalXp: number;
    level: {
        name: string;
        icon: string;
        minXp: number;
        maxXp: number;
    };
    nextLevel: {
        name: string;
        icon: string;
        minXp: number;
    } | null;
    progressPercent: number;
    currentStreak: number;
    longestStreak: number;
    lessonsCompleted: number;
    coursesCompleted: number;
    quizzesCompleted: number;
    achievements: (Achievement & {
        id: number;
        description: string;
        category: string;
        isUnlocked: boolean;
        unlockedAt: string | null;
    })[];
    recentAchievements: any[];
}
