import api from '../lib/api';

export const adminService = {
    // Stats
    getStats: async () => {
        const response = await api.get('/admin/stats');
        return response.data;
    },
    getBIStats: async (params?: { startDate?: string; endDate?: string; levelId?: number }) => {
        const response = await api.get('/admin/bi', { params });
        return response.data;
    },

    // Users
    getUsers: async () => {
        const response = await api.get('/users');
        return response.data;
    },
    createUser: async (data: any) => {
        const response = await api.post('/admin/users', data);
        return response.data;
    },
    updateUser: async (id: number, data: any) => {
        const response = await api.patch(`/users/${id}`, data);
        return response.data;
    },
    advancedUpdateUser: async (id: number, data: any) => {
        const response = await api.patch(`/admin/users/${id}/advanced`, data);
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
    deleteSubscription: async (id: number) => {
        const response = await api.delete(`/subscriptions/${id}`);
        return response.data;
    },

    // Courses
    getCourses: async (params?: any) => {
        const response = await api.get('/courses', { params });
        return response.data;
    },
    deleteCourse: async (id: number) => {
        const response = await api.delete(`/courses/${id}`);
        return response.data;
    },
    getCourseMetadata: async (category?: string) => {
        const response = await api.get(`/courses/meta/all${category ? `?category=${category}` : ''}`);
        return response.data;
    },
    getClasses: async () => {
        const response = await api.get('/classes');
        return response.data;
    },
    getPacks: async (params?: any) => {
        const response = await api.get('/packs', { params });
        return response.data;
    },

    // Notifications
    getNotifications: async () => {
        const response = await api.get('/notifications');
        return response.data;
    },
    createNotification: async (data: { title: string; message: string; target: string }) => {
        const response = await api.post('/notifications', data);
        return response.data;
    },
    deleteNotification: async (id: number) => {
        const response = await api.delete(`/notifications/${id}`);
        return response.data;
    },
};
