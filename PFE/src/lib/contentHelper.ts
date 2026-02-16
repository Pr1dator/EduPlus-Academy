/**
 * contentHelper.ts
 * Provides professional asset simulation for the EduPlus platform.
 * Replaces broken file:// protocols with high-fidelity professional assets.
 */

const PROFESSIONAL_ASSETS = {
    images: [
        "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200", // Technology/Learning
        "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?q=80&w=1200", // Library/Books
        "https://images.unsplash.com/photo-1513258496099-48168024adb0?q=80&w=1200", // Workspace/Creative
        "https://images.unsplash.com/photo-1524178232363-1fb28f74b0cd?q=80&w=1200", // Classroom/Collab
        "https://images.unsplash.com/photo-1501504905252-473c47e087f8?q=80&w=1200", // Modern UI/Design
        "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200", // Team/Business
    ],
    pdfs: [
        "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf",
        "https://www.adobe.com/support/products/enterprise/knowledgecenter/whitepapers/pdf/modern_academic_publishing.pdf",
    ],
    videos: [
        "https://www.youtube.com/embed/dQw4w9WgXcQ", // Example placeholder
    ]
};

export const getProfessionalAsset = (originalPath: string | null | undefined, type: 'image' | 'pdf' | 'video' | 'thumbnail' = 'image'): string => {
    if (!originalPath) return "";

    // If it's already a real external URL (http/https), keep it
    if (originalPath.startsWith('http')) return originalPath;

    // If it's a blob URL (local preview), keep it so the user sees their file
    if (originalPath.startsWith('blob:')) return originalPath;

    // If it's a simulated file:// path, return a professional alternative
    if (originalPath.startsWith('file://')) {
        const seed = originalPath.length; // Simple seed for deterministic results

        if (type === 'thumbnail' || type === 'image') {
            return PROFESSIONAL_ASSETS.images[seed % PROFESSIONAL_ASSETS.images.length];
        }

        if (type === 'pdf') {
            return PROFESSIONAL_ASSETS.pdfs[seed % PROFESSIONAL_ASSETS.pdfs.length];
        }
    }

    return originalPath;
};
