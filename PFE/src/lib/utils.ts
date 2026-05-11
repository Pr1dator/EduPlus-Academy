/**
 * Checks if a pack category represents a language pack.
 * Handles all known variations: 'Language', 'Langues', 'Langue', 'language', etc.
 */
export const isLanguageCategory = (category?: string | null): boolean => {
    if (!category) return false;
    return category.toLowerCase().startsWith('langu');
};

/**
 * Maps a pack name to a language code. Returns null if no match.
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

export const getImageUrl = (path: string | null | undefined) => {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) {
        return path;
    }
    
    // Prepend server base URL for relative paths (uploads)
    const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
    
    // Ensure the path starts with a slash and the baseUrl doesn't end with one
    const cleanBase = baseUrl.endsWith('/') ? baseUrl.slice(0, -1) : baseUrl;
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    
    return `${cleanBase}${cleanPath}`;
};

export const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'À l\'instant';
    if (mins < 60) return `Il y a ${mins} min`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `Il y a ${hours}h`;
    const days = Math.floor(hours / 24);
    if (days < 7) return `Il y a ${days}j`;
    return new Date(date).toLocaleDateString('fr-FR');
};

export const timeAgoShort = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'À l\'instant';
    if (mins < 60) return `${mins}m`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h`;
    const days = Math.floor(hours / 24);
    return `${days}j`;
};
export const formatSessionDate = (date: string | null | undefined) => {
    if (!date) return 'Bientôt';
    const d = new Date(date);
    const now = new Date();
    
    const isToday = d.toDateString() === now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const isTomorrow = d.toDateString() === tomorrow.toDateString();

    const time = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    if (isToday) return `Auj. à ${time}`;
    if (isTomorrow) return `Demain à ${time}`;
    
    return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) + ` à ${time}`;
};
