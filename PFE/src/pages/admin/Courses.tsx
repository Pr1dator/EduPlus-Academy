import { useState, useRef, useEffect } from 'react';
import {
    Search,
    BookOpen,
    Eye,
    Edit2,
    Trash2,
    Users,
    ChevronDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../services/adminService';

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
                className="flex items-center justify-between w-full min-w-[180px] bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/70 hover:bg-white/10 transition-all font-bold"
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
                        className="absolute z-[100] mt-2 w-full bg-riot-obsidian border border-white/10 rounded-xl shadow-2xl overflow-hidden"
                    >
                        <div className="p-1">
                            {options.map((opt) => (
                                <button
                                    key={opt.value}
                                    onClick={() => {
                                        onChange(opt.value);
                                        setIsOpen(false);
                                    }}
                                    className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-colors hover:bg-white/5 font-bold ${value === opt.value ? 'text-riot-teal bg-riot-teal/10' : 'text-slate-400 hover:text-white'}`}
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

const CourseManagement = () => {
    const [courses, setCourses] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedType, setSelectedType] = useState("");
    const [selectedLevel, setSelectedLevel] = useState("");
    const [searchQuery, setSearchQuery] = useState("");

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const response = await adminService.getCourses();
            setCourses(response.data);
        } catch (error) {
            console.error('Failed to fetch courses:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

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

    const typeOptions = [
        { value: "", label: "Tous les Types" },
        { value: "CLASS", label: "CLASS (Classique)" },
        { value: "LANGUAGE", label: "LANGUAGE (Langues)" },
    ];

    const levelOptions = [
        { value: "", label: "Tous les Niveaux" },
        { value: "PREMIERE_ANNEE", label: "1ère Année" },
        { value: "BAC", label: "BAC" },
        { value: "BEGINNER", label: "BEGINNER (Langue)" },
    ];

    const filteredCourses = courses.filter(c => {
        const matchesType = !selectedType || c.type === selectedType;
        const matchesLevel = !selectedLevel || c.level === selectedLevel;
        const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (c.author?.fullName || '').toLowerCase().includes(searchQuery.toLowerCase());
        return matchesType && matchesLevel && matchesSearch;
    });

    return (
        <div className="space-y-8 pb-12">
            <div>
                <h2 className="text-4xl font-black text-white mb-2">Gestion des Cours 📚</h2>
                <p className="text-slate-400 font-medium">Administrez le catalogue de formations et suivez les performances.</p>
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64 bg-white/5 border border-white/10 rounded-[2rem]">
                    <div className="w-10 h-10 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <>
                    {/* Filters Section */}
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6">
                        <div className="flex flex-col lg:flex-row gap-4 items-center">
                            <div className="relative flex-1 w-full group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-logo-blue transition-colors" size={18} />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Rechercher par titre, formateur..."
                                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-sm text-white focus:outline-none focus:border-white/30 transition-all placeholder:text-white/20 font-bold"
                                />
                            </div>
                            <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                                <Dropdown
                                    options={typeOptions}
                                    value={selectedType}
                                    onChange={setSelectedType}
                                    placeholder="Type"
                                />
                                <Dropdown
                                    options={levelOptions}
                                    value={selectedLevel}
                                    onChange={setSelectedLevel}
                                    placeholder="Niveau"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
                        <div className="overflow-x-auto overflow-visible">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="border-b border-white/5">
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Cours</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Type / Niveau</th>
                                        <th className="py-6 px-6 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Formateur</th>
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
                                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-logo-blue/10 to-transparent flex items-center justify-center border border-white/5">
                                                        <BookOpen size={20} className="text-logo-blue" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-white group-hover:text-logo-blue transition-colors">{course.title}</p>
                                                        <p className="text-[10px] text-white/30 uppercase tracking-widest mt-0.5">ID: #C-{course.id}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-5 px-6">
                                                <div className="space-y-1">
                                                    <span className="text-xs font-bold text-white/70 block">{course.type}</span>
                                                    <span className="text-[10px] text-white/30 uppercase tracking-wider">{course.level?.replace('_', ' ')}</span>
                                                </div>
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
