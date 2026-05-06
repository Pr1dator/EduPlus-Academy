import api from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface AiChatMessage {
    id: number;
    role: 'user' | 'assistant';
    content: string;
    courseId?: number | null;
    course?: { id: number; title: string } | null;
    createdAt: string;
}

export interface AiCourse {
    id: number;
    title: string;
    subject?: string;
    language?: string;
    level?: { name: string };
}

export const aiChatService = {
    async getHistory(): Promise<AiChatMessage[]> {
        const res = await api.get('/ai-chat/history');
        return res.data.data;
    },

    async clearHistory(): Promise<void> {
        await api.delete('/ai-chat/history');
    },

    async getMyCourses(): Promise<AiCourse[]> {
        const res = await api.get('/ai-chat/courses');
        return res.data.data;
    },

    streamMessage(
        message: string,
        courseId: number | null,
        onChunk: (content: string) => void,
        onDone: () => void,
        onError: (error: string) => void,
        onReplace?: (content: string) => void
    ): AbortController {
        const controller = new AbortController();
        const token = localStorage.getItem('token');

        fetch(`${API_BASE}/ai-chat/message`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ message, courseId }),
            signal: controller.signal
        })
            .then(async (response) => {
                if (!response.ok) {
                    // Handle security error responses (rate limit, injection, etc.)
                    try {
                        const errorData = await response.json();
                        const errorMsg = errorData.code === 'RATE_LIMIT_EXCEEDED'
                            ? '⏳ Trop de messages envoyés. Patiente un moment avant de réessayer.'
                            : errorData.code === 'PROMPT_INJECTION_DETECTED'
                            ? '🛡️ Ton message contient des instructions non autorisées. Reformule ta question pédagogique.'
                            : errorData.message || 'Erreur de connexion';
                        onError(errorMsg);
                    } catch {
                        onError('Erreur de connexion');
                    }
                    return;
                }

                if (!response.body) {
                    onError('Erreur de connexion');
                    return;
                }

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const { done, value } = await reader.read();
                    if (done) break;

                    buffer += decoder.decode(value, { stream: true });
                    const lines = buffer.split('\n\n');
                    buffer = lines.pop() || '';

                    for (const line of lines) {
                        if (!line.startsWith('data: ')) continue;
                        try {
                            const data = JSON.parse(line.substring(6));
                            if (data.content && !data.replace) onChunk(data.content);
                            if (data.replace && data.content && onReplace) onReplace(data.content);
                            if (data.done) onDone();
                            if (data.error) onError(data.error);
                        } catch {
                            // Skip malformed chunks
                        }
                    }
                }

                // Process remaining buffer
                if (buffer.startsWith('data: ')) {
                    try {
                        const data = JSON.parse(buffer.substring(6));
                        if (data.content) onChunk(data.content);
                        if (data.done) onDone();
                    } catch { /* skip */ }
                }
            })
            .catch((err) => {
                if (err.name !== 'AbortError') {
                    onError('Erreur réseau');
                }
            });

        return controller;
    }
};
