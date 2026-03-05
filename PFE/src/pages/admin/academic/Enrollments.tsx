import { useState, useEffect } from 'react';
import {
    Check,
    X,
    User,
    Package,
    Calendar
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { adminService } from '../../../services/adminService';

const EnrollmentManagement = () => {
    const [enrollments, setEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('PENDING');

    const fetchEnrollments = async () => {
        try {
            setLoading(true);
            const response = await adminService.getSubscriptions(filter);
            setEnrollments(response.data);
        } catch (error) {
            console.error('Failed to fetch enrollments:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollments();
    }, [filter]);

    const handleStatusUpdate = async (id: number, status: string) => {
        try {
            await adminService.updateSubscriptionStatus(id, status);
            // Refresh list
            fetchEnrollments();
        } catch (error) {
            alert('Erreur lors de la mise à jour du statut');
        }
    };

    return (
        <div className="space-y-8 pb-12">
            <div>
                <h2 className="text-4xl font-black text-white mb-2">Gestion des Inscriptions 🎓</h2>
                <p className="text-slate-400 font-medium">Validez les demandes d'accès aux packs et cours.</p>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-4">
                {[
                    { id: 'PENDING', label: 'En Attente' },
                    { id: 'ACTIVE', label: 'Approuvés' },
                    { id: 'REJECTED', label: 'Rejetés' },
                    { id: '', label: 'Tous' }
                ].map((f) => (
                    <button
                        key={f.id}
                        onClick={() => setFilter(f.id)}
                        className={`px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${filter === f.id ? 'bg-logo-yellow text-black border-logo-yellow' : 'bg-white/5 border border-white/10 text-slate-400 hover:text-white'}`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {loading ? (
                <div className="flex items-center justify-center h-64 bg-white/5 border border-white/10 rounded-[2rem]">
                    <div className="w-10 h-10 border-4 border-riot-teal border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : enrollments.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 bg-white/5 border border-white/10 rounded-[2rem] text-slate-500">
                    <Package size={48} className="mb-4 opacity-20" />
                    <p className="font-bold uppercase tracking-widest text-xs">Aucune demande trouvée</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-4">
                    <AnimatePresence>
                        {enrollments.map((en) => (
                            <motion.div
                                key={en.id}
                                layout
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                className="group relative bg-white/5 border border-white/10 rounded-[2rem] p-6 hover:bg-white/[0.08] transition-all duration-500"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                                    <div className="flex items-center gap-6">
                                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-riot-teal/20 to-riot-blue/20 flex items-center justify-center border border-white/5 shadow-2xl">
                                            <User className="text-riot-teal" size={24} />
                                        </div>
                                        <div>
                                            <h4 className="text-xl font-black text-white group-hover:text-riot-teal transition-colors tracking-tight">{en.user?.fullName}</h4>
                                            <div className="flex items-center gap-4 mt-1">
                                                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500">
                                                    <Package size={14} className="text-logo-yellow" />
                                                    {en.pack?.name}
                                                </span>
                                                <span className="flex items-center gap-1.5 text-xs font-bold text-slate-500 border-l border-white/10 pl-4">
                                                    <Calendar size={14} />
                                                    {new Date(en.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4">
                                        <div className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest border ${en.status === 'ACTIVE' ? 'border-emerald-500/20 text-emerald-500 bg-emerald-500/5' :
                                            en.status === 'PENDING' ? 'border-logo-yellow/20 text-logo-yellow bg-logo-yellow/5' :
                                                'border-riot-red/20 text-riot-red bg-riot-red/5'
                                            }`}>
                                            {en.status === 'PENDING' ? 'En Attente' : en.status === 'ACTIVE' ? 'Activé' : en.status}
                                        </div>

                                        {en.status === 'PENDING' && (
                                            <div className="flex items-center gap-2 ml-4">
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleStatusUpdate(en.id, 'ACTIVE')}
                                                    className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 flex items-center justify-center hover:bg-emerald-500 hover:text-white transition-all shadow-lg hover:shadow-emerald-500/20"
                                                >
                                                    <Check size={20} />
                                                </motion.button>
                                                <motion.button
                                                    whileHover={{ scale: 1.05 }}
                                                    whileTap={{ scale: 0.95 }}
                                                    onClick={() => handleStatusUpdate(en.id, 'REJECTED')}
                                                    className="w-12 h-12 rounded-xl bg-riot-red/10 border border-riot-red/20 text-riot-red flex items-center justify-center hover:bg-riot-red hover:text-white transition-all shadow-lg hover:shadow-riot-red/20"
                                                >
                                                    <X size={20} />
                                                </motion.button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default EnrollmentManagement;
