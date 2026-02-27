import { useState, useEffect } from 'react';
import {
    Search,
    BookOpen,
    Eye,
    Edit2,
    Trash2,
    Users
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { getImageUrl } from '../../lib/utils';

const CourseManagement = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [classes, setClasses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedLanguage, setSelectedLanguage] = useState("");
    const [selectedLevel, setSelectedLevel] = useState("");
    const [selectedClassId, setSelectedClassId] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const response = await adminService.getCourses({
                category: selectedCategory || undefined,
                language: selectedLanguage || undefined,
                level: selectedLevel || undefined,
                classId: selectedClassId || undefined,
            });
            setCourses(response.data);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchClasses = async () => {
        try {
            const response = await adminService.getClasses();
            setClasses(response.data);
        } catch (error) {
            console.error('Failed to fetch classes:', error);
        }
    };

    useEffect(() => {
        fetchClasses();
    }, []);

    useEffect(() => {
        setSelectedLanguage("");
        setSelectedLevel("");
        setSelectedClassId("");
        fetchCourses();
    }, [selectedCategory]);

    useEffect(() => {
        fetchCourses();
    }, [selectedLanguage, selectedLevel, selectedClassId]);

    const handleDeleteCourse = async (id: number) => {
        if (window.confirm('Voulez-vous vraiment supprimer ce cours ?')) {
            try {
                await adminService.deleteCourse(id);
                setCourses(courses.filter(c => c.id !== id));
            } catch (error) {
                alert('Erreur lors de la suppression');
            }
        }
    };

    const getLanguageOptions = () => {
        const base = [{ value: "", label: selectedCategory === "Langues" ? "Toutes les Langues" : "Toutes les Matières" }];

        if (selectedCategory === "Scientifique") {
            return [
                ...base,
                { value: "MATH", label: "Mathématiques" },
                { value: "PHYSIQUE", label: "Physique" },
                { value: "CHIMIE", label: "Chimie" },
                { value: "SVT", label: "SVT" },
            ];
        }

        if (selectedCategory === "Informatique") {
            return [
                ...base,
                { value: "REACT", label: "React JS" },
                { value: "NODE", label: "Node JS" },
                { value: "MOBILE", label: "Mobile Dev" },
                { value: "AI", label: "Intelligence Artificielle" },
                { value: "DESIGN", label: "UI/UX Design" },
            ];
        }

        if (selectedCategory === "Langues") {
            return [
                ...base,
                { value: "ENGLISH", label: "Anglais" },
                { value: "FRENCH", label: "Français" },
                { value: "ITALIAN", label: "Italien" },
                { value: "SPANISH", label: "Espagnol" },
                { value: "GERMAN", label: "Allemand" },
            ];
        }

        return base;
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
                <h2 className="text-4xl font-black text-white mb-2">Gestion des Cours 📚</h2>
                <p className="text-slate-400 font-medium">Administrez le catalogue de formations et suivez les performances par formateur.</p>
            </div>

            {loading && courses.length === 0 ? (
                <div className="flex items-center justify-center h-64 bg-white/5 border border-white/10 rounded-[2rem]">
                    <div className="w-10 h-10 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <>
                    {/* Filters Section */}
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] p-8 space-y-6">
                        <div className="relative group w-full">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-blue transition-colors" size={18} />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Rechercher par titre, formateur, matière..."
                                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-14 pr-6 text-sm text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-white/20 font-bold"
                            />
                        </div>

                        <div className="space-y-4">
                            {/* Category Pills */}
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    onClick={() => { setSelectedCategory(""); setSelectedLanguage(""); setSelectedLevel(""); setSelectedClassId(""); }}
                                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${!selectedCategory ? 'bg-logo-yellow text-black' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                >
                                    Tout
                                </button>
                                {['Scientifique', 'Informatique', 'Langues'].map(cat => (
                                    <button
                                        key={cat}
                                        onClick={() => { setSelectedCategory(cat); setSelectedLanguage(""); setSelectedLevel(""); setSelectedClassId(""); }}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedCategory === cat ? 'bg-logo-yellow text-black' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            {/* Sub-filters (Matière / Langue) */}
                            {selectedCategory && (
                                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-white/5">
                                    <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mr-2">Matière / Langue:</span>
                                    <button
                                        onClick={() => setSelectedLanguage("")}
                                        className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${!selectedLanguage ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        Toutes
                                    </button>
                                    {getLanguageOptions().slice(1).map(opt => (
                                        <button
                                            key={opt.value}
                                            onClick={() => setSelectedLanguage(opt.value)}
                                            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${selectedLanguage === opt.value ? 'bg-riot-teal text-white' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            )}

                            {/* Level Filters */}
                            {selectedCategory && (
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        onClick={() => { setSelectedLevel(""); setSelectedClassId(""); }}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${(!selectedLevel && !selectedClassId) ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                    >
                                        Tous les Niveaux
                                    </button>
                                    {selectedCategory === 'Langues' ? (
                                        ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'].map(l => (
                                            <button
                                                key={l}
                                                onClick={() => { setSelectedLevel(l); setSelectedClassId(""); }}
                                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedLevel === l ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                            >
                                                {l === 'BEGINNER' ? 'Débutant' : l === 'INTERMEDIATE' ? 'Intermédiaire' : 'Avancé'}
                                            </button>
                                        ))
                                    ) : (
                                        classes.map(c => (
                                            <button
                                                key={c.id}
                                                onClick={() => { setSelectedClassId(c.id.toString()); setSelectedLevel(""); }}
                                                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedClassId === c.id.toString() ? 'bg-logo-blue text-white shadow-lg shadow-logo-blue/20' : 'bg-white/5 text-slate-500 hover:bg-white/10'}`}
                                            >
                                                {c.name}
                                            </button>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                        <div className="overflow-x-auto overflow-visible">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="py-6 px-6 text-[10px] font-black text-white uppercase tracking-[0.2em]">Cours</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-white uppercase tracking-[0.2em]">Catégorie / Matière</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-white uppercase tracking-[0.2em]">Niveau</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-white uppercase tracking-[0.2em]">Formateur</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Modules</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Statut</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5">
                                    {filteredCourses.map((course) => (
                                        <tr key={course.id} className="group hover:bg-white/[0.02] transition-colors">
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-riot-obsidian flex items-center justify-center border border-white/5 overflow-hidden">
                                                        {course.thumbnailUrl ? (
                                                            <img src={getImageUrl(course.thumbnailUrl)} className="w-full h-full object-cover" alt="" />
                                                        ) : (
                                                            <BookOpen size={20} className="text-logo-blue opacity-50" />
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-white group-hover:text-logo-blue transition-colors">{course.title}</p>
                                                        <p className="text-[10px] text-white/30 uppercase tracking-widest mt-0.5">ID: #C-{course.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="space-y-1">
                                                    <span className="text-xs font-bold text-white block">{course.category}</span>
                                                    <span className="text-[10px] font-black text-logo-yellow uppercase tracking-wider">{course.language || 'Général/Mixte'}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <span className="text-sm font-bold text-white/50">{course.level?.replace('_', ' ')}</span>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-[10px] font-bold text-riot-teal">
                                                        {course.author?.fullName[0] || 'U'}
                                                    </div>
                                                    <span className="text-sm text-white/60">{course.author?.fullName}</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="flex items-center gap-2">
                                                    <Users size={14} className="text-slate-500" />
                                                    <span className="text-sm font-bold text-white/70">{course._count?.modules || 0} Modules</span>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${course.published
                                                    ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5'
                                                    : 'border-riot-red/20 text-riot-red bg-riot-red/5'
                                                    }`}>
                                                    <span className={`w-1 h-1 rounded-full mr-1.5 ${course.published ? 'bg-emerald-500' : 'bg-riot-red'}`} />
                                                    {course.published ? 'Publié' : 'Brouillon'}
                                                </span>
                                            </td>
                                            <td className="py-5 px-6 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {[
                                                        { icon: Eye, color: 'hover:text-logo-blue', label: 'Voir', action: () => { } },
                                                        { icon: Edit2, color: 'hover:text-white', label: 'Éditer', action: () => { } },
                                                        { icon: Trash2, color: 'hover:text-riot-red', label: 'Supprimer', action: () => handleDeleteCourse(course.id) }
                                                    ].map((btn, idx) => (
                                                        <button
                                                            key={idx}
                                                            onClick={btn.action}
                                                            className={`p-2 rounded-xl bg-white/0 hover:bg-white/5 text-slate-500 transition-all ${btn.color}`}
                                                        >
                                                            <btn.icon size={16} />
                                                        </button>
                                                    ))}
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
