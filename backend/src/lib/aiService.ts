import Groq from 'groq-sdk';
import fs from 'fs';
import path from 'path';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

interface GeneratedQuestion {
    questionText: string;
    questionType: 'QCM' | 'OPEN_ENDED';
    options: string[];
    correctOption: number;
}

interface PlacementGenerationParams {
    language: string;
    level: string;
    numberOfQuestions?: number;
    sourceText?: string;
}

export const generateQuizFromText = async (
    textContent: string,
    qcmCount: number = 10,
    openEndedCount: number = 0,
    language: string = 'fr'
): Promise<GeneratedQuestion[]> => {
    const langInstruction = language === 'fr'
        ? 'Génère les questions et réponses en français.'
        : 'Generate questions and answers in English.';

    const numberOfQuestions = qcmCount + openEndedCount;

    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'system',
                content: `Tu es un assistant pédagogique expert. Tu dois créer un mélange de questions de quiz basées sur le contenu fourni. ${langInstruction}

Tu dois créer EXACTEMENT ${qcmCount} questions QCM (choix multiples) et ${openEndedCount} questions ouvertes (réponse libre en paragraphe).

Pour les questions QCM :
- Chaque question doit avoir exactement 4 options et une seule bonne réponse.
- "questionType" doit être "QCM"
- "options" est un tableau de 4 chaînes
- "correctOption" est l'index (0-3) de la bonne réponse

Pour les questions ouvertes :
- Ce sont des questions qui nécessitent une réponse rédigée (1-3 paragraphes).
- "questionType" doit être "OPEN_ENDED"
- "options" doit être un tableau vide []
- "correctOption" doit être 0

Retourne un objet JSON avec cette structure exacte :
{
  "questions": [
    {
      "questionText": "La question ici ?",
      "questionType": "QCM",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctOption": 0
    },
    {
      "questionText": "Expliquez en détail...",
      "questionType": "OPEN_ENDED",
      "options": [],
      "correctOption": 0
    }
  ]
}

Mélange les types de questions dans un ordre logique et progressif.`
            },
            {
                role: 'user',
                content: `Crée exactement ${numberOfQuestions} questions (${qcmCount} QCM + ${openEndedCount} ouvertes) basées sur ce contenu :\n\n${textContent.substring(0, 12000)}`
            }
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.5,
        max_tokens: 4096,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error('No response from AI');

    const parsed = JSON.parse(content);
    if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Invalid AI response format');
    }

    return parsed.questions.map((q: any, idx: number) => {
        const type = q.questionType === 'OPEN_ENDED' ? 'OPEN_ENDED' : 'QCM';

        if (type === 'QCM') {
            const originalOptions = (q.options || []).slice(0, 4);
            const correctIdx = typeof q.correctOption === 'number' ? q.correctOption : 0;
            const correctText = originalOptions[correctIdx];

            // Fisher-Yates shuffle to randomize option positions
            const shuffled = [...originalOptions];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }

            return {
                questionText: q.questionText,
                questionType: 'QCM' as const,
                options: shuffled,
                correctOption: shuffled.indexOf(correctText),
                order: idx + 1,
            };
        } else {
            return {
                questionText: q.questionText,
                questionType: 'OPEN_ENDED' as const,
                options: [],
                correctOption: 0,
                order: idx + 1,
            };
        }
    });
};

const normalizeLanguageName = (language: string): string => {
    const map: Record<string, string> = {
        FRENCH: 'français',
        ENGLISH: 'anglais',
        ITALIAN: 'italien',
        SPANISH: 'espagnol',
        GERMAN: 'allemand',
    };
    return map[language] || language.toLowerCase();
};

export const generatePlacementQuestions = async ({
    language,
    level,
    numberOfQuestions = 12,
    sourceText,
}: PlacementGenerationParams): Promise<GeneratedQuestion[]> => {
    const langName = normalizeLanguageName(language);
    const modeInstruction = sourceText && sourceText.trim().length > 50
        ? `Base tes questions prioritairement sur le contenu fourni, mais ajuste la difficulté au niveau ${level}.`
        : `Génère des questions originales adaptées au niveau ${level} en ${langName}.`;

    const qcmCount = Math.ceil(numberOfQuestions * 0.7);
    const openCount = numberOfQuestions - qcmCount;

    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'system',
                content: `Tu es un expert en évaluation linguistique (test de niveau).
Crée un test de placement mixte avec exactement ${qcmCount} questions QCM et ${openCount} questions ouvertes pour un apprenant de niveau ${level} en ${langName}.
Évite les ambiguïtés et les formulations pièges.
${modeInstruction}

Pour les questions QCM :
- Chaque question doit avoir exactement 4 options, avec une seule bonne réponse.
- "questionType" doit être "QCM"
- "options" est un tableau de 4 chaînes
- "correctOption" est l'index (0-3) de la bonne réponse

Pour les questions ouvertes :
- Ce sont des questions de compréhension ou d'expression écrite.
- "questionType" doit être "OPEN_ENDED"
- "options" doit être un tableau vide []
- "correctOption" doit être 0

Retourne strictement un JSON de cette forme :
{
  "questions": [
    {
      "questionText": "Question ...",
      "questionType": "QCM",
      "options": ["A", "B", "C", "D"],
      "correctOption": 0
    },
    {
      "questionText": "Rédigez un court texte...",
      "questionType": "OPEN_ENDED",
      "options": [],
      "correctOption": 0
    }
  ]
}`
            },
            {
                role: 'user',
                content: sourceText && sourceText.trim().length > 50
                    ? `Contenu source:\n${sourceText.substring(0, 12000)}`
                    : `Génère maintenant le test de niveau ${level} en ${langName} avec ${qcmCount} QCM et ${openCount} questions ouvertes.`
            }
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.4,
        max_tokens: 4096,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error('No response from AI');

    const parsed = JSON.parse(content);
    if (!parsed.questions || !Array.isArray(parsed.questions)) {
        throw new Error('Invalid AI response format');
    }

    return parsed.questions.map((q: any) => {
        const type = q.questionType === 'OPEN_ENDED' ? 'OPEN_ENDED' : 'QCM';

        if (type === 'QCM') {
            const options = Array.isArray(q.options) ? q.options.slice(0, 4) : [];
            if (options.length !== 4) {
                throw new Error('Each QCM question must have exactly 4 options');
            }
            const correct = typeof q.correctOption === 'number' ? q.correctOption : 0;
            const safeCorrect = Math.min(Math.max(correct, 0), 3);
            const correctText = options[safeCorrect];

            const shuffled = [...options];
            for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
            }

            return {
                questionText: q.questionText,
                questionType: 'QCM' as const,
                options: shuffled,
                correctOption: shuffled.indexOf(correctText),
            };
        } else {
            return {
                questionText: q.questionText,
                questionType: 'OPEN_ENDED' as const,
                options: [],
                correctOption: 0,
            };
        }
    });
};

export const extractTextFromPdf = async (filePath: string): Promise<string> => {
    const absolutePath = path.resolve(filePath);
    const dataBuffer = fs.readFileSync(absolutePath);
    // pdf-parse v2: class-based API with named export PDFParse
    const { PDFParse } = require('pdf-parse');
    const parser = new PDFParse({ data: new Uint8Array(dataBuffer) });
    const result = await parser.getText();
    return result.text;
};

interface StudentProfile {
    name: string;
    level: string;
    subscribedPacks: string[];
    enrolledCourses: Array<{ title: string; subject: string; progress: number; completedLessons?: number; totalLessons?: number }>;
    quizResults: Array<{ quizTitle: string; score: number; total: number; subject: string }>;
    weakAreas: string[];
    strongAreas: string[];
    availableCourses: Array<{ id: number; title: string; subject: string; category: string }>;
}

interface Recommendation {
    courseId: number | null;
    title: string;
    reason: string;
    type: 'REVIEW' | 'ADVANCE' | 'EXPLORE' | 'PRACTICE' | 'UPGRADE';
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    icon: string;
}

export const generateRecommendations = async (
    profile: StudentProfile,
): Promise<Recommendation[]> => {
    const completion = await groq.chat.completions.create({
        messages: [
            {
                role: 'system',
                content: `Tu es un conseiller pédagogique IA expert. Tu analyses le profil d'un étudiant et tu génères des recommandations personnalisées et motivantes.

IMPORTANT : L'étudiant est abonné UNIQUEMENT aux packs suivants : ${profile.subscribedPacks.join(', ') || 'Aucun pack'}
Tu ne dois JAMAIS recommander un cours ou sujet qui ne fait PAS partie de ses packs abonnés.
Si l'étudiant n'a pas assez de cours disponibles ou si tu penses qu'il gagnerait à explorer d'autres matières, utilise le type "UPGRADE" pour lui suggérer de s'abonner à un nouveau pack.

Retourne un objet JSON avec cette structure exacte :
{
  "recommendations": [
    {
      "courseId": null,
      "title": "Titre court et accrocheur de la recommandation",
      "reason": "Explication personnalisée et encourageante (2-3 phrases max, tutoie l'étudiant)",
      "type": "REVIEW | ADVANCE | EXPLORE | PRACTICE | UPGRADE",
      "priority": "HIGH | MEDIUM | LOW",
      "icon": "emoji pertinent"
    }
  ]
}

Types de recommandations :
- REVIEW : Revoir un cours/sujet où l'étudiant a des lacunes (dans ses packs seulement)
- ADVANCE : Passer au niveau supérieur dans un sujet maîtrisé (dans ses packs seulement)
- EXPLORE : Découvrir un nouveau cours disponible dans ses packs actuels
- PRACTICE : S'entraîner davantage (quiz, exercices) sur ses matières actuelles
- UPGRADE : Suggérer de s'abonner à un nouveau pack pour élargir son apprentissage (maximum 1 par génération)

Règles :
- Génère exactement 4-6 recommandations variées
- Si un courseId est pertinent parmi les "cours disponibles", utilise-le. Sinon mets null
- Ne recommande JAMAIS un cours qui n'est pas dans la liste "cours disponibles"
- Sois encourageant et bienveillant, jamais négatif
- Utilise le prénom de l'étudiant quand c'est naturel
- Les recommandations doivent être concrètes et actionnables
- Priorise les lacunes (REVIEW/PRACTICE) en HIGH, les forces (ADVANCE) en MEDIUM
- Maximum 1 recommandation UPGRADE, en priorité LOW`
            },
            {
                role: 'user',
                content: `Profil de l'étudiant :
Nom: ${profile.name}
Niveau: ${profile.level}
Packs abonnés: ${profile.subscribedPacks.join(', ') || 'Aucun'}

Cours inscrits et progression :
${profile.enrolledCourses.map(c => `- ${c.title} (${c.subject}) : ${c.progress}% complété${c.completedLessons != null ? ` (${c.completedLessons}/${c.totalLessons} leçons terminées)` : ''}`).join('\n') || 'Aucun cours commencé'}

Résultats de quiz :
${profile.quizResults.map(q => `- ${q.quizTitle} (${q.subject}) : ${q.score}/${q.total} (${Math.round(q.score / q.total * 100)}%)`).join('\n') || 'Aucun quiz passé'}

Points faibles identifiés : ${profile.weakAreas.length > 0 ? profile.weakAreas.join(', ') : 'Pas encore identifiés'}
Points forts : ${profile.strongAreas.length > 0 ? profile.strongAreas.join(', ') : 'Pas encore identifiés'}

Cours disponibles (dans ses packs) non commencés :
${profile.availableCourses.map(c => `- [ID:${c.id}] ${c.title} (${c.subject}, ${c.category})`).join('\n') || 'Aucun autre cours disponible dans ses packs actuels'}`
            }
        ],
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.7,
        max_tokens: 2048,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error('No response from AI');

    const parsed = JSON.parse(content);
    if (!parsed.recommendations || !Array.isArray(parsed.recommendations)) {
        throw new Error('Invalid AI response format');
    }

    return parsed.recommendations.map((r: any) => ({
        courseId: r.courseId ?? null,
        title: r.title || 'Recommandation',
        reason: r.reason || '',
        type: ['REVIEW', 'ADVANCE', 'EXPLORE', 'PRACTICE', 'UPGRADE'].includes(r.type) ? r.type : 'EXPLORE',
        priority: ['HIGH', 'MEDIUM', 'LOW'].includes(r.priority) ? r.priority : 'MEDIUM',
        icon: r.icon || '📚',
    }));
};
