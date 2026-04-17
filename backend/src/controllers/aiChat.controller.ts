import { Response } from 'express';
import Groq from 'groq-sdk';
import prisma from '../lib/prisma';
import { AuthRequest } from '../middleware/auth.middleware';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const SYSTEM_PROMPT = `Tu es EduBot, l'assistant pédagogique intelligent d'EDU PLUS Academy. Tu aides les étudiants à comprendre leurs cours, expliques les concepts difficiles, et proposes des révisions personnalisées.

Règles:
- Réponds toujours en français
- Sois patient, encourageant et pédagogique
- Si un contexte de cours est fourni, base tes réponses dessus
- Propose des exemples concrets et des analogies simples
- Utilise du formatage markdown: **gras**, listes avec -, blocs de code avec \`\`\`
- Garde tes réponses structurées et concises
- Si tu ne connais pas la réponse, dis-le honnêtement
- Encourage l'étudiant et valorise ses efforts`;

// ─── Stream AI message (SSE) ───
export const streamMessage = async (req: AuthRequest, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
        const userId = req.user!.userId;
        const { message, courseId } = req.body;

        if (!message?.trim()) {
            res.write(`data: ${JSON.stringify({ error: 'Message requis' })}\n\n`);
            res.end();
            return;
        }

        // Save user message
        await prisma.aiChatMessage.create({
            data: { userId, role: 'user', content: message.trim(), courseId: courseId || null }
        });

        // Build course context if provided
        let courseContext = '';
        if (courseId) {
            const course = await prisma.course.findUnique({
                where: { id: parseInt(courseId.toString()) },
                include: {
                    modules: {
                        include: { lessons: { select: { id: true, title: true, content: true, type: true }, orderBy: { order: 'asc' } } },
                        orderBy: { order: 'asc' }
                    },
                    author: { select: { fullName: true } },
                    level: { select: { name: true } }
                }
            });

            if (course) {
                // Get completed lessons for this course
                const allLessonIds = course.modules.flatMap(m => m.lessons.map(l => l.id));
                const completedLessons = await prisma.lessonProgress.findMany({
                    where: { userId, lessonId: { in: allLessonIds } },
                    select: { lessonId: true }
                });
                const completedSet = new Set(completedLessons.map(lp => lp.lessonId));
                const completedCount = completedSet.size;
                const totalCount = allLessonIds.length;
                const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

                const lessonsText = course.modules.flatMap(m =>
                    m.lessons.map(l => `[${m.title} > ${l.title}]${completedSet.has(l.id) ? ' ✅' : ' ⬜'}: ${l.content?.substring(0, 600) || `(contenu ${l.type.toLowerCase()})`}`)
                ).join('\n');

                courseContext = `\n\n--- CONTEXTE DU COURS ---\nTitre: ${course.title}\nFormateur: ${course.author.fullName}\nNiveau: ${course.level?.name || 'N/A'}\nMatière: ${course.subject || course.language || 'Général'}\nProgression: ${completedCount}/${totalCount} leçons complétées (${progressPct}%)\n\nContenu des leçons (✅ = complétée, ⬜ = pas encore):\n${lessonsText}\n--- FIN DU CONTEXTE ---`;
            }
        }

        // Build student progress context (overall)
        let progressContext = '';
        try {
            const studentProgress = await prisma.lessonProgress.findMany({
                where: { userId },
                include: {
                    lesson: {
                        select: {
                            id: true,
                            module: {
                                select: {
                                    course: { select: { id: true, title: true, subject: true, language: true } },
                                    _count: { select: { lessons: true } }
                                }
                            }
                        }
                    }
                }
            });

            if (studentProgress.length > 0) {
                const courseMap = new Map<number, { title: string; subject: string; completed: number }>();
                for (const lp of studentProgress) {
                    const course = lp.lesson.module.course;
                    if (!courseMap.has(course.id)) {
                        courseMap.set(course.id, { title: course.title, subject: course.subject || course.language || 'Général', completed: 0 });
                    }
                    courseMap.get(course.id)!.completed++;
                }

                const progressLines = Array.from(courseMap.values())
                    .map(c => `- ${c.title} (${c.subject}): ${c.completed} leçons complétées`)
                    .join('\n');

                progressContext = `\n\n--- PROGRESSION GLOBALE DE L'ÉTUDIANT ---\n${progressLines}\n--- FIN PROGRESSION ---`;
            }
        } catch (e) {
            // Non-critical: don't fail the chat if progress fetch fails
        }

        // Fetch recent history (last 20 messages for context window)
        const history = await prisma.aiChatMessage.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' },
            take: 20
        });

        const messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
            { role: 'system', content: SYSTEM_PROMPT + courseContext + progressContext }
        ];

        // Add history in chronological order (skip the message we just saved — it's the last user msg)
        const historyReversed = history.reverse();
        for (const msg of historyReversed) {
            messages.push({
                role: msg.role as 'user' | 'assistant',
                content: msg.content
            });
        }

        // Stream from Groq
        const stream = await groq.chat.completions.create({
            model: 'llama-3.3-70b-versatile',
            messages,
            stream: true,
            temperature: 0.7,
            max_tokens: 2048
        });

        let fullResponse = '';

        for await (const chunk of stream) {
            const content = chunk.choices[0]?.delta?.content || '';
            if (content) {
                fullResponse += content;
                res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
        }

        // Save assistant response
        if (fullResponse) {
            await prisma.aiChatMessage.create({
                data: { userId, role: 'assistant', content: fullResponse, courseId: courseId || null }
            });
        }

        res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
        res.end();
    } catch (error) {
        console.error('AI Chat stream error:', error);
        res.write(`data: ${JSON.stringify({ error: 'Erreur lors de la génération de la réponse' })}\n\n`);
        res.end();
    }
};

// ─── Get chat history ───
export const getHistory = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;

        const messages = await prisma.aiChatMessage.findMany({
            where: { userId },
            orderBy: { createdAt: 'asc' },
            take: 50,
            include: { course: { select: { id: true, title: true } } }
        });

        res.json({ status: 'success', data: messages });
    } catch (error) {
        console.error('AI Chat history error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

// ─── Clear chat history ───
export const clearHistory = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;
        await prisma.aiChatMessage.deleteMany({ where: { userId } });
        res.json({ status: 'success', message: 'Historique supprimé' });
    } catch (error) {
        console.error('AI Chat clear error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};

export const getMyCourses = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user!.userId;

        // 1. Get student's active subscriptions
        const subscriptions = await prisma.userSubscription.findMany({
            where: { userId, status: 'ACTIVE' },
            include: { pack: true },
        });

        // 2. Get student's groups
        const studentGroups = await prisma.group.findMany({
            where: { students: { some: { id: userId } } },
            select: { levelId: true, id: true }
        });
        const studentLevelIds = studentGroups.map(g => g.levelId);
        const studentGroupIds = studentGroups.map(g => g.id);

        // Helper for subject aliases
        const getSubjectAliases = (sub: string) => {
            const results = [sub, sub.toLowerCase(), sub.toUpperCase(), sub.charAt(0).toUpperCase() + sub.slice(1)];
            const s = sub.toLowerCase();
            if (s.includes('angl') || s.includes('engl')) results.push('Anglais', 'ANGLAIS', 'ENGLISH', 'English', 'engl');
            if (s.includes('fran') || s.includes('fren')) results.push('Français', 'FRANCAIS', 'FRENCH', 'French', 'fren');
            if (s.includes('esp') || s.includes('span')) results.push('Espagnol', 'ESPAGNOL', 'SPANISH', 'Spanish', 'span');
            if (s.includes('ital')) results.push('Italien', 'ITALIEN', 'ITALIAN', 'Italian');
            if (s.includes('alle') || s.includes('germ')) results.push('Allemand', 'ALLEMAND', 'GERMAN', 'German');
            return [...new Set(results)]; // Unique
        };

        const subscribedAcademicSubjects = subscriptions
            .filter(s => s.pack.category !== 'Language' && s.pack.category !== 'Langues')
            .map(s => s.pack.name);

        const subscribedLanguages = subscriptions
            .filter(s => s.pack.category === 'Language' || s.pack.category === 'Langues')
            .map(s => s.pack.name.replace('Pack ', '').trim());
        const subscribedLanguageAliases = subscribedLanguages.flatMap(getSubjectAliases);

        const testResults = await prisma.languageTestResult.findMany({
            where: { userId }
        });

        const allLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
        const languageConditions = testResults
            .filter(tr => subscribedLanguageAliases.includes(tr.language))
            .map(tr => {
                const accessibleLevels = tr.assignedLevel ? [tr.assignedLevel] : allLevels;
                return {
                    category: { in: ['Language', 'Langues', 'Langue', 'langues', 'language'] },
                    language: { in: getSubjectAliases(tr.language) },
                    languageLevel: { in: accessibleLevels as any }
                };
            });

        const hasFilters = subscribedAcademicSubjects.length > 0 || languageConditions.length > 0;

        const courseWhere: any = hasFilters ? {
            published: true,
            OR: [
                {
                    levelId: { in: studentLevelIds },
                    subject: { in: subscribedAcademicSubjects },
                    OR: [
                        { groups: { none: {} } },
                        { groups: { some: { id: { in: studentGroupIds } } } }
                    ]
                },
                ...languageConditions
            ]
        } : { published: true, id: -1 }; 

        const courses = await prisma.course.findMany({
            where: courseWhere,
            select: {
                id: true,
                title: true,
                subject: true,
                language: true,
                level: { select: { name: true } }
            },
            orderBy: { updatedAt: 'desc' },
            take: 20
        });

        res.json({ status: 'success', data: courses });
    } catch (error) {
        console.error('AI Chat courses error:', error);
        res.status(500).json({ status: 'error', message: 'Erreur' });
    }
};
