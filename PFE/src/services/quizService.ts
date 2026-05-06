import api from '../lib/api';

export const quizService = {
    // --- Trainer ---
    getTrainerQuizzes: async () => {
        const res = await api.get('/quizzes');
        return res.data;
    },
    getQuizById: async (id: number) => {
        const res = await api.get(`/quizzes/${id}`);
        return res.data;
    },
    createQuiz: async (data: { title: string; description?: string; duration?: number; type?: string; groupId?: number; courseId?: number }) => {
        const res = await api.post('/quizzes', data);
        return res.data;
    },
    updateQuiz: async (id: number, data: Record<string, unknown>) => {
        const res = await api.patch(`/quizzes/${id}`, data);
        return res.data;
    },
    deleteQuiz: async (id: number) => {
        const res = await api.delete(`/quizzes/${id}`);
        return res.data;
    },
    addQuestion: async (quizId: number, data: { questionText: string; options: string[]; correctOption: number; order?: number }) => {
        const res = await api.post(`/quizzes/${quizId}/questions`, data);
        return res.data;
    },
    updateQuestion: async (id: number, data: Record<string, unknown>) => {
        const res = await api.put(`/quizzes/questions/${id}`, data);
        return res.data;
    },
    deleteQuestion: async (id: number) => {
        const res = await api.delete(`/quizzes/questions/${id}`);
        return res.data;
    },
    generateFromPdf: async (quizId: number, file: File, numberOfQuestions: number = 10, language: string = 'fr') => {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('numberOfQuestions', numberOfQuestions.toString());
        formData.append('language', language);
        const res = await api.post(`/quizzes/${quizId}/generate`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: 120000,
        });
        return res.data;
    },
    getAssignmentOptions: async () => {
        const res = await api.get('/quizzes/options');
        return res.data;
    },
    getQuizAnalytics: async (id: number) => {
        const res = await api.get(`/quizzes/${id}/analytics`);
        return res.data;
    },

    // --- Student ---
    getStudentQuizzes: async () => {
        const res = await api.get('/quizzes/student/list');
        return res.data;
    },
    getStudentCourseQuizzes: async (courseId: number) => {
        const res = await api.get(`/quizzes/student/course/${courseId}`);
        return res.data;
    },
    getStudentQuizDetail: async (id: number) => {
        const res = await api.get(`/quizzes/student/${id}`);
        return res.data;
    },
    submitQuiz: async (data: { quizId: number; answers: Record<number, number> }) => {
        const res = await api.post('/quizzes/student/submit', data);
        return res.data;
    },
};
