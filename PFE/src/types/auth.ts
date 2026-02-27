export interface User {
    id: number;
    email: string;
    fullName: string;
    role: 'STUDENT' | 'TRAINER' | 'ADMIN';
    classId?: number | null;
    phone?: string;
    avatar?: string | null;
    bio?: string;
    isVerified: boolean;
    isPaymentVerified: boolean;
    hasPassedPlacementTest: boolean;
    academicLevel?: string;
    class?: {
        id: number;
        name: string;
        level: string;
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
