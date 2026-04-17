/**
 * Checks if a pack category represents a language pack.
 * Handles all known variations: 'Language', 'Langues', 'Langue', 'language', etc.
 */
export const isLanguageCategory = (category?: string | null): boolean => {
    if (!category) return false;
    return category.toLowerCase().startsWith('langu');
};

/**
 * Array of known language category values for use in Prisma `in` filters.
 */
export const LANGUAGE_CATEGORIES = ['Language', 'Langues', 'Langue', 'langues', 'language'];

/**
 * Maps a pack name (e.g. "Anglais", "Français") to a language code (e.g. "ENGLISH", "FRENCH").
 * Returns null if no match found.
 */
export const packNameToLanguageCode = (name: string): 'ENGLISH' | 'FRENCH' | 'ITALIAN' | 'SPANISH' | 'GERMAN' | null => {
    const lower = name.toLowerCase();
    if (lower.includes('anglais') || lower.includes('english')) return 'ENGLISH';
    if (lower.includes('français') || lower.includes('french')) return 'FRENCH';
    if (lower.includes('italien') || lower.includes('italian')) return 'ITALIAN';
    if (lower.includes('espagnol') || lower.includes('spanish')) return 'SPANISH';
    if (lower.includes('allemand') || lower.includes('german')) return 'GERMAN';
    return null;
};

/**
 * Maps a language code (e.g. "ENGLISH") to the French level name prefix (e.g. "Anglais").
 * Used to construct level names like "Anglais A1" from language code + proficiency.
 */
export const languageCodeToLevelPrefix = (code: string): string | null => {
    const map: Record<string, string> = {
        'ENGLISH': 'Anglais',
        'FRENCH': 'Français',
        'ITALIAN': 'Italien',
        'SPANISH': 'Espagnol',
        'GERMAN': 'Allemand',
    };
    return map[code] || null;
};

const LANG_ORDER_BASE: Record<string, number> = {
    'Anglais': 20, 'Français': 30, 'Italien': 40, 'Allemand': 50, 'Espagnol': 60,
};

const PROF_ORDER: Record<string, number> = {
    'A1': 0, 'A2': 1, 'B1': 2, 'B2': 3, 'C1': 4, 'C2': 5,
};

/**
 * Computes a stable sort order for a language level like "Anglais B1" → 22.
 */
export const languageLevelOrder = (prefix: string, proficiency: string): number => {
    return (LANG_ORDER_BASE[prefix] || 20) + (PROF_ORDER[proficiency] || 0);
};
