export const getImageUrl = (path: string | null | undefined) => {
    if (!path) return '';
    if (path.startsWith('http') || path.startsWith('blob:') || path.startsWith('data:')) {
        return path;
    }
    // Prepend server base URL for relative paths (uploads)
    return `http://localhost:5000${path}`;
};
