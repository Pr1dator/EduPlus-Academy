export interface User {
    id: number;
    email: string;
    fullName: string;
    role: 'STUDENT' | 'TRAINER' | 'ADMIN';
    classId?: number | null;
    phone?: string;
    avatar?: string | null;
}


export interface AuthResponse {
    status: string;
    message: string;
    data: {
        user: User;
        token: string;
    };
}
