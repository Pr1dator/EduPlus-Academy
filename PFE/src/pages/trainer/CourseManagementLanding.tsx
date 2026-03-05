import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    Loader2,
    BookOpen,
    Layout,
    Users,
    ChevronDown,
    Eye,
    Video,
    ChevronRight
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

interface PedagogicalContext {
    id: string;
    type: 'ACADEMIC' | 'LANGUAGE';
    title: string;
    progress: number;
    context: {
        levelId?: number;
        groupId?: number;
        groupName?: string;
        subject?: string;
        language?: string;
        level?: string;
        groups?: Array<{ id: number; name: string }>;
    };
}

interface CourseManagementLandingProps {
    onCreateCourse: (context: any) => void;
    onManageCourses: (filter: any) => void;
}

const CourseManagementLanding: React.FC<CourseManagementLandingProps> = ({ onCreateCourse, onManageCourses }) => {
    const { user } = useAuth();
    const [contexts, setContexts] = useState<PedagogicalContext[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        console.log('👤 Current user:', user);
        console.log('🔑 User role:', user?.role);
        
        // Only fetch contexts if user is authenticated and is a trainer
        if (!user || user.role !== 'TRAINER') {
            console.log('❌ User not authenticated or not a trainer');
            setIsLoading(false);
            return;
        }
        
        const fetchContexts = async () => {
            try {
                console.log('🎯 Fetching trainer contexts...');
                console.log('🔑 Token exists:', !!localStorage.getItem('token'));
                console.log('👤 User from storage:', JSON.parse(localStorage.getItem('user') || '{}'));
                
                const response = await api.get('/trainer/get-context');
                console.log('📊 API Response:', response.data);
                console.log('📊 Response status:', response.status);
                console.log('📊 Response headers:', response.headers);
                
                const missions = response.data.data.missions || [];
                console.log('🚀 Missions:', missions);
                console.log('🚀 Missions length:', missions.length);
                
                setContexts(missions);
            } catch (error) {
                console.error("Failed to fetch trainer contexts", error);
                if (error && typeof error === 'object' && 'response' in error) {
                    const axiosError = error as any;
                    console.error("Error response:", axiosError.response);
                    console.error("Error status:", axiosError.response?.status);
                    console.error("Error data:", axiosError.response?.data);
                }
            } finally {
                setIsLoading(false);
            }
        };
        fetchContexts();
    }, [user]);

    const academicContexts = contexts.filter(c => c.type === 'ACADEMIC');
    const languageContexts = contexts.filter(c => c.type === 'LANGUAGE');

    console.log('📚 Academic contexts:', academicContexts);
    console.log('🌐 Language contexts:', languageContexts);
    console.log('📊 Total contexts:', contexts.length);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <Loader2 className="w-12 h-12 text-logo-yellow animate-spin" />
                <p className="text-slate-500 font-bold uppercase tracking-widest text-xs tracking-tighter">Initialisation de votre espace...</p>
            </div>
        );
    }

    // Show error if user is not authenticated or not a trainer
    if (!user || user.role !== 'TRAINER') {
        return (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
                <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
                    <Layout className="text-red-400" size={32} />
                </div>
                <h3 className="text-xl font-bold text-red-400 uppercase tracking-tighter">Accès non autorisé</h3>
                <p className="text-slate-500 font-medium text-center max-w-md">
                    Vous devez être connecté en tant que formateur pour accéder à cette page.
                </p>
            </div>
        );
    }

    const ContextCard = ({ item, idx }: { item: PedagogicalContext; idx: number }) => {
        const [isExpanded, setIsExpanded] = useState(false);

        return (
            <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`group relative bg-white/[0.02] border transition-all duration-500 overflow-hidden flex flex-col shadow-2xl backdrop-blur-md rounded-[2.5rem] ${isExpanded ? 'border-logo-yellow/30 bg-white/[0.05] ring-1 ring-logo-yellow/20' : 'border-white/10 hover:border-white/20'
                    }`}
            >
                {/* Visual Ambient */}
                <div className={`absolute top-0 right-0 w-64 h-64 blur-[100px] rounded-full opacity-5 pointer-events-none -mr-20 -mt-20 group-hover:opacity-20 transition-opacity ${item.type === 'ACADEMIC' ? 'bg-indigo-500' : 'bg-amber-500'
                    }`} />

                <div
                    className="p-8 space-y-6 flex-1 flex flex-col relative z-10 cursor-pointer"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex items-start justify-between">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border shadow-2xl transform transition-transform group-hover:scale-110 ${item.type === 'ACADEMIC'
                            ? 'bg-gradient-to-br from-indigo-500/20 to-indigo-500/5 border-indigo-500/20 text-indigo-400'
                            : 'bg-gradient-to-br from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400'
                            }`}>
                            {item.type === 'ACADEMIC' ? <Layout size={32} /> : <BookOpen size={32} />}
                        </div>

                        <div className={`p-2 rounded-xl bg-white/5 border border-white/10 text-slate-500 transition-transform duration-500 ${isExpanded ? 'rotate-180 text-logo-yellow border-logo-yellow/20' : ''}`}>
                            <ChevronDown size={20} />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <h3 className="text-3xl font-black text-white leading-tight group-hover:text-logo-yellow transition-colors break-words">
                            {item.title}
                        </h3>
                        <div className="flex items-center gap-2 text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">
                            <Users className="w-3.5 h-3.5" />
                            {item.context.groups && item.context.groups.length > 0
                                ? `${item.context.groups.length} Groupes Assignés`
                                : 'Tous les élèves'}
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {isExpanded && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "circOut" }}
                            className="bg-black/20 border-t border-white/5 overflow-hidden"
                        >
                            <div className="p-8 space-y-6">
                                <div className="space-y-4">
                                    <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Choisir la portée de publication</p>

                                    {/* Primary Level-Wide Action */}
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <button
                                            onClick={() => onManageCourses({ ...item.context, groupId: null, groupName: null })}
                                            className="p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl flex flex-col items-start gap-4 transition-all group/btn"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-logo-yellow/10 text-logo-yellow flex items-center justify-center group-hover/btn:scale-110 transition-transform">
                                                <Eye size={20} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block text-xs font-black text-white uppercase tracking-tight">Vue d'ensemble</span>
                                                <span className="text-[10px] text-slate-500 font-bold">Tout le niveau</span>
                                            </div>
                                        </button>

                                        <button
                                            onClick={() => onCreateCourse({ ...item.context, groupId: null, groupName: null })}
                                            className="p-5 bg-logo-yellow text-black rounded-3xl flex flex-col items-start gap-4 transition-all hover:scale-[1.02] shadow-xl shadow-logo-yellow/5"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-black/10 flex items-center justify-center">
                                                <Plus size={20} />
                                            </div>
                                            <div className="text-left">
                                                <span className="block text-xs font-black uppercase tracking-tight">Nouveau Cours</span>
                                                <span className="text-[10px] opacity-70 font-bold text-black uppercase">Pour tout le niveau</span>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Group-specific Actions */}
                                    {item.context.groups && item.context.groups.length > 0 && (
                                        <div className="pt-6 border-t border-white/5 space-y-4">
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 ml-1">Assignation Spécifique</p>
                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                                {item.context.groups.map((group: any) => (
                                                    <button
                                                        key={group.id}
                                                        onClick={() => onManageCourses({ ...item.context, groupId: group.id, groupName: group.name })}
                                                        className="px-4 py-3 rounded-2xl bg-white/5 border border-white/5 hover:border-logo-yellow/30 hover:bg-logo-yellow/5 transition-all text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white group/groupbtn"
                                                    >
                                                        Groupe {group.name}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        );
    };

    return (
        <div className="space-y-16 pb-32 pt-8">
            {/* Academic Content Block - ONLY show if not empty */}
            {academicContexts.length > 0 && (
                <div className="space-y-10">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20 shadow-inner">
                            <Layout className="text-indigo-400" size={32} />
                        </div>
                        <div>
                            <h3 className="text-4xl font-black text-white uppercase tracking-tighter">Mes Niveaux</h3>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Contenu académique assigné</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                        {academicContexts.map((item: PedagogicalContext, idx: number) => (
                            <ContextCard key={item.id} item={item} idx={idx} />
                        ))}
                    </div>
                </div>
            )}

            {/* Language Content Block - ONLY show if not empty */}
            {languageContexts.length > 0 && (
                <div className="space-y-10">
                    <div className="flex items-center gap-6 pt-10 border-t border-white/5">
                        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shadow-inner">
                            <BookOpen className="text-amber-400" size={32} />
                        </div>
                        <div>
                            <h3 className="text-4xl font-black text-white uppercase tracking-tighter">Mes Langues</h3>
                            <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mt-1 italic">Formation linguistique active</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
                        {languageContexts.map((item: PedagogicalContext, idx: number) => (
                            <ContextCard key={item.id} item={item} idx={idx} />
                        ))}
                    </div>
                </div>
            )}

            {/* Empty State fallback if EVERYTHING is empty */}
            {contexts.length === 0 && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-40 border-2 border-dashed border-white/5 rounded-[4rem] bg-white/[0.01]"
                >
                    <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center mb-8 border border-white/10">
                        <Layout className="text-slate-600" size={40} />
                    </div>
                    <h3 className="text-2xl font-black text-slate-400 uppercase tracking-tighter mb-2">Aucune affectation trouvée</h3>
                    <p className="text-slate-600 font-bold text-sm">Veuillez contacter l'administration pour vos accès pédagogiques.</p>
                </motion.div>
            )}

            {/* Direct Launch Banner */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-10 rounded-[3.5rem] bg-gradient-to-r from-red-600/20 via-red-600/5 to-transparent border border-red-500/20 relative overflow-hidden mt-32 group shadow-2xl"
            >
                <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="space-y-4 text-center md:text-left">
                        <div className="flex items-center gap-3 justify-center md:justify-start text-red-500">
                            <Video className="w-6 h-6 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-[0.3em] underline decoration-red-500/30">Live Streaming</span>
                        </div>
                        <h3 className="text-4xl font-black text-white leading-tight">Lancer une session en direct</h3>
                        <p className="text-slate-400 font-medium text-lg max-w-xl">
                            Connectez-vous instantanément avec vos groupes et boostez l'engagement de vos étudiants.
                        </p>
                    </div>
                    <button className="px-12 py-6 bg-red-600 text-white rounded-[2rem] font-black hover:bg-red-500 hover:scale-105 transition-all shadow-2xl shadow-red-600/30 flex items-center gap-3 group/btn">
                        <span>Démarrer Maintenant</span>
                        <ChevronRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                </div>
                <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 blur-[100px] rounded-full -mr-32 -mt-32 pointer-events-none" />
            </motion.div>
        </div>
    );
};

export default CourseManagementLanding;
