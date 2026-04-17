import { createContext, useState, useContext, useEffect, type ReactNode } from 'react';
import api from '../lib/api';
import type { User, AuthResponse } from '../types/auth';

interface AuthContextType {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (
        email: string,
        password: string,
        fullName: string,
        role: 'STUDENT' | 'TRAINER',
        levelId?: number,
        selectedPacks?: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[],
        phone?: string,
        address?: string,
        studentGoal?: 'ACADEMIC' | 'LANGUAGES' | 'BOTH'


    ) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(localStorage.getItem('token'));
    const [isLoading, setIsLoading] = useState<boolean>(true);

    useEffect(() => {
        // Check if user is persisted in local storage on mount
        const storedUser = localStorage.getItem('user');
        const storedToken = localStorage.getItem('token');

        if (storedUser && storedToken) {
            setUser(JSON.parse(storedUser));
            setToken(storedToken);
            // Refresh to get latest verification status from DB
            api.get<{ status: string, data: User }>('/users/profile')
                .then(res => {
                    const updatedUser = res.data.data;
                    localStorage.setItem('user', JSON.stringify(updatedUser));
                    setUser(updatedUser);
                })
                .catch(err => {
                    console.error('Initial refresh failed', err);
                    if (err.response?.status === 401) {
                        logout();
                    }
                });
        }
        setIsLoading(false);

        // SYNC ACROSS TABS
        const handleStorageChange = (e: StorageEvent) => {
            if (e.key === 'token') {
                const newToken = e.newValue;
                setToken(newToken);
                if (!newToken) {
                    setUser(null);
                }
            }
            if (e.key === 'user') {
                const newUser = e.newValue ? JSON.parse(e.newValue) : null;
                setUser(newUser);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await api.post<AuthResponse>('/auth/login', { email, password });
            const { user, token } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);
        } catch (error) {
            console.error('Login failed', error);
            throw error;
        }
    };

    const register = async (
        email: string,
        password: string,
        fullName: string,
        role: 'STUDENT' | 'TRAINER',
        levelId?: number,
        selectedPacks?: { packId: number, type: 'INDIVIDUAL' | 'GROUP' }[],
        phone?: string,
        address?: string,
        studentGoal?: 'ACADEMIC' | 'LANGUAGES' | 'BOTH'


    ) => {
        try {
            const response = await api.post<AuthResponse>('/auth/register', {
                email,
                password,
                fullName,
                role,
                levelId,
                selectedPacks,
                phone,
                address,
                studentGoal
            });
            const { user, token } = response.data.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setToken(token);
            setUser(user);
        } catch (error) {
            console.error('Registration failed', error);
            throw error;
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('eduplus_active_tab_student');
        localStorage.removeItem('eduplus_active_tab_trainer');
        localStorage.removeItem('eduplus_active_tab_admin');
        localStorage.removeItem('eduplus_ai_recommendations');
        setToken(null);
        setUser(null);
    };

    const refreshUser = async () => {
        try {
            const response = await api.get<{ status: string, data: User }>('/users/profile');
            const updatedUser = response.data.data;
            localStorage.setItem('user', JSON.stringify(updatedUser));
            setUser(updatedUser);
        } catch (error) {
            console.error('Failed to refresh user', error);
        }
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            isAuthenticated: !!user,
            isLoading,
            login,
            register,
            logout,
            refreshUser
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
