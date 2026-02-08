export interface User {
    id: number;
    email: string;
    fullName: string;
    role: 'STUDENT' | 'TRAINER' | 'ADMIN';
}

export interface AuthResponse {
    status: string;
    message: string;
    data: {
        user: User;
        token: string;
    };
}
