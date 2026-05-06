export interface User {
    id: number;
    email: string;
    fullName: string;
    role: 'STUDENT' | 'TRAINER' | 'ADMIN';
    levelId?: number | null;
    phone?: string;
    avatar?: string | null;
    bio?: string;
    isVerified: boolean;
    isPaymentVerified: boolean;
    hasPassedPlacementTest: boolean;
    studentGoal?: 'ACADEMIC' | 'LANGUAGES';

    academicLevel?: string;
    level?: {
        id: number;
        name: string;
        category: string;
    };
    subscriptions?: Array<{
        id: number;
        pack: {
            name: string;
            category: string;
        };
        type: 'INDIVIDUAL' | 'GROUP';
        status: string;
    }>;
    testResults?: Array<{
        language: 'FRENCH' | 'ENGLISH' | 'ITALIAN' | 'SPANISH' | 'GERMAN';
        score: number;
        assignedLevel: string;
        status?: string;
    }>;
}


export interface AuthResponse {
    status: string;
    message: string;
    data: {
        user: User;
        token: string;
    };
}
