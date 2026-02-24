import api from '../lib/api';

export const testService = {
    // Admin
    getTests: async () => {
        const response = await api.get('/tests');
        return response.data;
    },
    getTestById: async (id: number) => {
        const response = await api.get(`/tests/${id}`);
        return response.data;
    },
    createTest: async (data: { title: string, language: string }) => {
        const response = await api.post('/tests', data);
        return response.data;
    },
    updateTest: async (id: number, data: any) => {
        const response = await api.patch(`/tests/${id}`, data);
        return response.data;
    },
    addQuestion: async (testId: number, data: any) => {
        const response = await api.post(`/tests/${testId}/questions`, data);
        return response.data;
    },
    deleteQuestion: async (id: number) => {
        const response = await api.delete(`/tests/questions/${id}`);
        return response.data;
    },

    // Student
    getActiveTest: async (language?: string) => {
        const response = await api.get('/tests/active', { params: { language } });
        return response.data;
    },
    submitTest: async (data: { testId: number, answers: any }) => {
        const response = await api.post('/tests/submit', data);
        return response.data;
    }
};
