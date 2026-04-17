import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { getGamificationProfile, getLeaderboard, getUserGroups } from '../lib/gamificationService';

export const getProfile = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const profile = await getGamificationProfile(userId);
        res.status(200).json({ status: 'success', data: profile });
    } catch (error) {
        console.error('Get gamification profile error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch gamification profile' });
    }
};

export const getLeaderboardData = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ status: 'error', message: 'Unauthorized' });
        }

        const limit = parseInt(req.query.limit as string) || 10;
        const groupId = req.query.groupId ? parseInt(req.query.groupId as string) : undefined;

        // Fetch user's available groups for the filter UI
        const userGroups = await getUserGroups(userId);

        // If groupId is provided, verify user belongs to it
        if (groupId && !userGroups.find(g => g.id === groupId)) {
            return res.status(403).json({ status: 'error', message: 'Not a member of this group' });
        }

        const leaderboard = await getLeaderboard(userId, Math.min(limit, 50), groupId);

        res.status(200).json({
            status: 'success',
            data: {
                ...leaderboard,
                userGroups,
                activeGroupId: groupId || null,
            },
        });
    } catch (error) {
        console.error('Get leaderboard error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to fetch leaderboard' });
    }
};
