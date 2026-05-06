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
    deleteTest: async (id: number) => {
        const response = await api.delete(`/tests/${id}`);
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
    updateQuestion: async (id: number, data: any) => {
        const response = await api.put(`/tests/questions/${id}`, data);
        return response.data;
    },
    importQuestions: async (testId: number, payload: { file?: File; level?: string; numberOfQuestions?: number }) => {
        const formData = new FormData();
        if (payload.file) formData.append('file', payload.file);
        if (payload.level) formData.append('level', payload.level);
        if (payload.numberOfQuestions) formData.append('numberOfQuestions', String(payload.numberOfQuestions));
        const response = await api.post(`/tests/import/${testId}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },
    getPendingReviews: async () => {
        const response = await api.get('/tests/reviews/pending');
        return response.data;
    },
    reviewTest: async (resultId: number, data: { openEndedScores: Record<number, number>; reviewerComments: string; finalScore: number; assignedLevel: string }) => {
        const response = await api.post(`/tests/reviews/${resultId}`, data);
        return response.data;
    },

    // Student
    getActiveTest: async (language?: string) => {
        const response = await api.get('/tests/active', { params: { language } });
        return response.data;
    },
    getAvailability: async () => {
        const response = await api.get('/tests/availability');
        return response.data;
    },
    submitTest: async (data: { testId: number, answers: any }) => {
        const response = await api.post('/tests/submit', data);
        return response.data;
    }
};
