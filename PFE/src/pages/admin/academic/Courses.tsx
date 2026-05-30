import { useState, useEffect, useRef } from 'react';
import {
    Search,
    BookOpen,
    Eye,
    Edit2,
    Trash2,
    Users
} from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { getImageUrl } from '../../../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, Filter } from 'lucide-react';
import { toast } from 'react-hot-toast';

// --- Sub-components ---

const Dropdown = ({ options, value, onChange, placeholder }: { options: any[], value: string, onChange: (v: string) => void, placeholder: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setIsOpen(false);
        };
        document.addEventListener('mousedown', handleClick);
        return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const selected = options.find(o => o.value === value);

    return (
        <div className="relative" ref={ref}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center justify-between w-full min-w-[200px] bg-card border border-divider rounded-xl px-4 py-3 text-sm text-heading/70 hover:bg-elevated transition-all font-bold"
            >
                <span>{selected ? selected.label : placeholder}</span>
                <ChevronDown size={16} className={`ml-2 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: 10 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="absolute z-[100] mt-2 w-full bg-card border border-divider rounded-xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-1 max-h-60 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
                            {options.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2.5 text-base rounded-lg transition-colors hover:bg-card font-bold ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-body hover:text-heading'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


const CourseManagement = ({ onPreviewCourse }: { onPreviewCourse?: (id: number) => void }) => {
    const [courses, setCourses] = useState<any[]>([]);
    const [levels, setLevels] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("");
    const [selectedLanguageLevel, setSelectedLanguageLevel] = useState("");
    const [selectedLevelId, setSelectedLevelId] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [metadata, setMetadata] = useState<{ categories: string[], languages: string[], levels: string[] }>({
        categories: [],
        languages: [],
        levels: []
    });


    const fetchCourses = async () => {
        try {
            setLoading(true);
            const response = await adminService.getCourses({
                category: selectedCategory || undefined,
                language: selectedLanguage || undefined,
                languageLevel: selectedLanguageLevel || undefined,
                levelId: selectedLevelId || undefined,
            });
            setCourses(response.data);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchLevels = async () => {
        try {
            const response = await adminService.getClasses(); // Endpoint still /classes but returns levels
            setLevels(response.data);
        } catch (error) {
            console.error('Failed to fetch levels:', error);
        }
    };

    const fetchMetadata = async () => {
        try {
            const response = await adminService.getCourseMetadata(selectedCategory || undefined);
            setMetadata(response.data);
        } catch (error) {
            console.error('Failed to fetch metadata:', error);
        }
    };

    useEffect(() => {
        fetchLevels();
    }, []);

    useEffect(() => {
        fetchMetadata();
    }, [selectedCategory]);


    useEffect(() => {
        setSelectedLanguage("");
        setSelectedLanguageLevel("");
        setSelectedLevelId("");
        fetchCourses();
    }, [selectedCategory]);

    useEffect(() => {
        fetchCourses();
    }, [selectedLanguage, selectedLanguageLevel, selectedLevelId]);

    const handleDeleteCourse = async (id: number) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce cours ?')) {
            try {
                await adminService.deleteCourse(id);
                setCourses(courses.filter(c => c.id !== id));
                toast.success('Cours supprimé avec succès');
            } catch (error) {
                toast.error('Erreur lors de la suppression');
            }
        }
    };

    const getCategoryDisplay = (course: any) => {
        const cat = course.category || course.pack?.category;
        if (cat === 'Language') return 'Langues';
        if (cat === 'PRIMARY') return 'Primaire';
        if (cat === 'COLLÈGE') return 'Collège';
        if (cat === 'SECOND') return 'Secondaire';
        if (course.type === 'LANGUAGE') return 'Langues';
        return 'Académique';
    };



    const filteredCourses = courses.filter(c => {

        const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.author?.fullName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.language || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesSearch;
    });

    return (
        <div className="space-y-8 pb-12">
            <div>
                <h2 className="text-4xl font-black text-heading mb-2">Gestion des Cours 📚</h2>
                <p className="text-body font-medium">Administrez le catalogue de formations et suivez les performances par formateur.</p>
            </div>

            {loading && courses.length === 0 ? (
                <div className="flex items-center justify-center h-64 bg-card border border-divider rounded-[2rem]">
                    <div className="w-10 h-10 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <>
                    {/* Filters Section (Redesigned) */}
                    <div className="bg-card border border-divider rounded-[2rem] p-6 space-y-6">
                        <div className="flex flex-col lg:flex-row gap-4 items-center">
                            {/* Search bar */}
                            <div className="relative flex-1 w-full group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-heading/30 group-focus-within:text-logo-blue transition-colors" size={18} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Rechercher par titre, formateur..."
                                    className="w-full bg-card border border-divider rounded-xl py-3 pl-12 pr-4 text-sm text-heading focus:outline-none focus:border-divider transition-all placeholder:text-heading/20 font-bold"
                                />
                            </div>

                            {/* Dropdowns */}
                            <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
                                <Dropdown
                                    placeholder="Catégorie"
                                    value={selectedCategory}
                                    onChange={(val) => {
                                        setSelectedCategory(val);
                                        setSelectedLanguage("");
                                        setSelectedLanguageLevel("");
                                        setSelectedLevelId("");
                                    }}
                                    options={[
                                        { value: "", label: "Toute Catégorie" },
                                        { value: "ACADEMIC", label: "Académique" },
                                        ...metadata.categories
                                            .filter(cat => cat && cat !== 'Language')
                                            .map(cat => ({
                                                value: cat,
                                                label: cat === 'PRIMARY' ? 'Primaire' :
                                                    cat === 'COLLÈGE' ? 'Collège' :
                                                        cat === 'SECOND' ? 'Secondaire' : cat
                                            })),
                                        ...(metadata.categories.includes('Language') ? [{ value: 'Language', label: 'Langues' }] : [])
                                    ]}
                                />




                                <Dropdown
                                    placeholder="Niveau"
                                    value={selectedCategory === 'Language' ? selectedLanguageLevel : selectedLevelId}
                                    onChange={(val) => {
                                        if (selectedCategory === 'Language') {
                                            setSelectedLanguageLevel(val);
                                            setSelectedLevelId("");
                                        } else {
                                            setSelectedLevelId(val);
                                            setSelectedLanguageLevel("");
                                        }
                                    }}
                                    options={
                                        selectedCategory === 'Language'
                                            ? [
                                                { value: "", label: "Tous les Niveaux" },
                                                { value: "A1", label: "A1 - Débutant" },
                                                { value: "A2", label: "A2 - Élémentaire" },
                                                { value: "B1", label: "B1 - Intermédiaire" },
                                                { value: "B2", label: "B2 - Intermédiaire+" },
                                                { value: "C1", label: "C1 - Avancé" },
                                                { value: "C2", label: "C2 - Maîtrise" }
                                            ]
                                            : [
                                                { value: "", label: "Tous les Niveaux" },
                                                ...levels.map(l => ({ value: l.id.toString(), label: l.name }))
                                            ]
                                    }
                                />

                                <Dropdown
                                    placeholder="Matière"
                                    value={selectedLanguage}
                                    onChange={setSelectedLanguage}
                                    options={[
                                        { value: "", label: "Toutes les Matières" },
                                        ...metadata.languages.map(lang => ({ value: lang, label: lang }))
                                    ]}
                                />


                                <button className="flex items-center space-x-2 bg-card border border-divider rounded-xl px-4 py-3 text-sm text-heading/70 hover:bg-elevated transition-all whitespace-nowrap font-bold">
                                    <Filter size={18} />
                                    <span>Filtres</span>
                                </button>
                            </div>
                        </div>
                    </div>


                    {/* Table Section */}
                    <div className="bg-card border border-divider rounded-[2rem] overflow-hidden">
                        <div className="overflow-x-auto overflow-visible">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-divider-soft">
                                        <th className="py-8 px-10 text-xs font-black text-heading uppercase tracking-[0.2em]">Cours</th>
                                        <th className="py-8 px-10 text-xs font-black text-heading uppercase tracking-[0.2em]">Cycle / Matière</th>
                                        <th className="py-8 px-10 text-xs font-black text-heading uppercase tracking-[0.2em]">Niveau</th>
                                        <th className="py-8 px-10 text-xs font-black text-heading uppercase tracking-[0.2em]">Formateur</th>

                                        <th className="py-8 px-10 text-xs font-black text-subtle uppercase tracking-[0.2em]">Modules</th>
                                        <th className="py-8 px-10 text-xs font-black text-subtle uppercase tracking-[0.2em]">Statut</th>
                                        <th className="py-8 px-10 text-xs font-black text-subtle uppercase tracking-[0.2em] text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredCourses.map((course) => (
                                        <tr key={course.id} className="group hover:bg-white/[0.02] transition-colors">
                                            <td className="py-7 px-10">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-riot-obsidian flex items-center justify-center border border-divider-soft overflow-hidden">
                                                        {course.thumbnailUrl ? (
                                                            <img src={getImageUrl(course.thumbnailUrl)} className="w-full h-full object-cover" alt="" />
                                                        ) : (
                                                            <BookOpen size={20} className="text-logo-blue opacity-50" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-heading group-hover:text-logo-blue transition-colors">{course.title}</p>
                                                        <p className="text-xs text-heading/30 uppercase tracking-widest mt-0.5">ID: #C-{course.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-7 px-10">
                                                <div className="space-y-1">
                                                    <span className="text-xs font-bold text-heading block">{getCategoryDisplay(course)}</span>
                                                    <span className="text-xs font-black text-logo-yellow uppercase tracking-wider">{course.subject || course.language || 'Général'}</span>
                                                </div>
                                            </td>

                                            <td className="py-7 px-10">
                                                <span className="text-sm font-bold text-heading/50">{course.level?.name || (
                                                    course.languageLevel
                                                        ? ({ A1: 'A1 - Débutant', A2: 'A2 - Élémentaire', B1: 'B1 - Intermédiaire', B2: 'B2 - Intermédiaire+', C1: 'C1 - Avancé', C2: 'C2 - Maîtrise' } as Record<string, string>)[course.languageLevel as string] || course.languageLevel
                                                        : 'N/A'
                                                )}</span>
                                            </td>

                                            <td className="py-7 px-10">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-7 h-7 rounded-full bg-elevated flex items-center justify-center text-xs font-bold text-riot-teal">
                                                        {course.author?.fullName[0] || 'U'}
                                                    </div>
                                                    <span className="text-sm text-heading/60">{course.author?.fullName}</span>
                                                </div>
                                            </td>
                                            <td className="py-7 px-10">
                                                <div className="flex items-center gap-2">
                                                    <Users size={14} className="text-subtle" />
                                                    <span className="text-sm font-bold text-heading/70">{course._count?.modules || 0} Modules</span>
                                                </div>
                                            </td>
                                            <td className="py-7 px-10">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-black uppercase tracking-tighter border ${course.published
                                                    ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5'
                                                    : 'border-riot-red/20 text-riot-red bg-riot-red/5'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${course.published ? 'bg-emerald-500' : 'bg-riot-red'}`} />
                                                    {course.published ? 'Publié' : 'Brouillon'}
                                                </span>
                                            </td>
                                            <td className="py-5 px-6 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => onPreviewCourse?.(course.id)}
                                                        className="p-2 rounded-xl bg-white/0 hover:bg-card text-subtle hover:text-logo-blue transition-all"
                                                        title="Voir un aperçu"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteCourse(course.id)}
                                                        className="p-2 rounded-xl bg-white/0 hover:bg-card text-subtle hover:text-riot-red transition-all"
                                                        title="Supprimer"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default CourseManagement;
