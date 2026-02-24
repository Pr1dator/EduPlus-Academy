import api from '../lib/api';

export const adminService = {
    // Stats
    getStats: async () => {
        const response = await api.get('/admin/stats');
        return response.data;
    },

    // Users
    getUsers: async () => {
        const response = await api.get('/users');
        return response.data;
    },
    updateUser: async (id: number, data: any) => {
        const response = await api.patch(`/users/${id}`, data);
        return response.data;
    },
    deleteUser: async (id: number) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    },

    // Subscriptions
    getSubscriptions: async (status?: string) => {
        const params = status ? { status } : {};
        const response = await api.get('/subscriptions', { params });
        return response.data;
    },
    updateSubscriptionStatus: async (id: number, status: string) => {
        const response = await api.patch(`/subscriptions/${id}/status`, { status });
        return response.data;
    },

    // Courses
    getCourses: async () => {
        const response = await api.get('/courses');
        return response.data;
    },
    deleteCourse: async (id: number) => {
        const response = await api.delete(`/courses/${id}`);
        return response.data;
    }
};
