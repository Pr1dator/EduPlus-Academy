import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    X,
    Clock,
    Trash2,
    Edit2
} from 'lucide-react';

interface Session {
    id: string;
    title: string;
    day: string;
    startTime: string;
    endTime: string;
    type: 'CLASS' | 'EXAM' | 'WORKSHOP';
    color: string;
}

const DAYS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
const TIME_SLOTS = [
    { start: '08:00', end: '10:00' },
    { start: '10:00', end: '12:00' },
    { start: '14:00', end: '16:00' },
    { start: '16:00', end: '18:00' },
    { start: '18:00', end: '20:00' },
    { start: '20:00', end: '22:00' },
];

const AdminCalendar: React.FC = () => {
    const [sessions, setSessions] = useState<Session[]>([
        { id: '1', title: 'React Advanced', day: 'Lundi', startTime: '10:00', endTime: '12:00', type: 'CLASS', color: 'bg-logo-blue' },
        { id: '2', title: 'Math Test', day: 'Mercredi', startTime: '14:00', endTime: '16:00', type: 'EXAM', color: 'bg-riot-red' },
    ]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSession, setEditingSession] = useState<Session | null>(null);
    const [formData, setFormData] = useState<Partial<Session>>({
        title: '',
        day: 'Lundi',
        startTime: '08:00',
        endTime: '10:00',
        type: 'CLASS',
    });

    const handleOpenModal = (session?: Session) => {
        if (session) {
            setEditingSession(session);
            setFormData(session);
        } else {
            setEditingSession(null);
            setFormData({
                title: '',
                day: 'Lundi',
                startTime: '08:00',
                endTime: '10:00',
                type: 'CLASS',
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingSession(null);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (editingSession) {
            setSessions(sessions.map(s => s.id === editingSession.id ? { ...s, ...formData } as Session : s));
        } else {
            const newSession: Session = {
                ...formData,
                id: Math.random().toString(36).substr(2, 9),
                color: formData.type === 'CLASS' ? 'bg-logo-blue' : formData.type === 'EXAM' ? 'bg-riot-red' : 'bg-riot-teal'
            } as Session;
            setSessions([...sessions, newSession]);
        }
        handleCloseModal();
    };

    const handleDelete = (id: string) => {
        setSessions(sessions.filter(s => s.id !== id));
    };

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                <div>
                    <h2 className="text-4xl font-black text-white mb-2">Emploi du Temps 📅</h2>
                    <p className="text-slate-400 font-medium text-lg">Gérez la planification stratégique des sessions académiques.</p>
                </div>

                <motion.button
                    whileHover={{
                        backgroundColor: "#009ed9",
                        boxShadow: "0 0 40px rgba(0, 174, 239, 0.4)"
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => handleOpenModal()}
                    className="group relative px-10 py-5 bg-logo-blue text-white rounded-2xl font-black flex items-center justify-center gap-4 transition-all overflow-hidden shadow-lg shadow-black/20 border border-white/10"
                >
                    <div className="absolute inset-0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                    <Plus size={20} className="relative z-10 group-hover:rotate-90 transition-transform duration-500" />
                    <span className="relative z-10 uppercase tracking-[0.2em] text-xs font-black">Nouvelle Séance</span>
                </motion.button>
            </div>

            {/* Calendar Grid Container */}
            <div className="bg-white/5 border border-white/10 rounded-[2.5rem] overflow-hidden backdrop-blur-xl">
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse min-w-[1000px] table-fixed">
                        <thead>
                            <tr>
                                <th className="p-6 border-b border-r border-white/5 bg-white/[0.02] w-28">
                                    <Clock size={20} className="text-slate-500 mx-auto" />
                                </th>
                                {DAYS.map(day => (
                                    <th key={day} className="p-6 border-b border-r border-white/5 bg-white/[0.02]">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-logo-blue">{day}</span>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {TIME_SLOTS.map((slot) => (
                                <tr key={slot.start}>
                                    <td className="p-4 border-b border-r border-white/5 bg-white/[0.01] text-center w-28">
                                        <span className="text-[10px] font-black text-slate-500 whitespace-nowrap">
                                            {slot.start} - {slot.end}
                                        </span>
                                    </td>
                                    {DAYS.map(day => {
                                        const session = sessions.find(s => s.day === day && s.startTime === slot.start);
                                        return (
                                            <td key={`${day}-${slot.start}`} className="p-2 border-b border-r border-white/5 h-40 relative group">
                                                {session ? (
                                                    <motion.div
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        className={`h-full w-full rounded-2xl ${session.color} p-4 flex flex-col justify-between relative shadow-xl overflow-hidden`}
                                                    >
                                                        <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 blur-2xl rounded-full -mr-10 -mt-10" />

                                                        <div className="relative z-10">
                                                            <div className="flex items-center justify-between mb-2">
                                                                <span className="text-[9px] font-black uppercase tracking-widest bg-white/20 px-2 py-0.5 rounded text-white">
                                                                    {session.type}
                                                                </span>
                                                                <div className="flex gap-2">
                                                                    <button onClick={() => handleOpenModal(session)} className="hover:text-black transition-colors">
                                                                        <Edit2 size={12} />
                                                                    </button>
                                                                    <button onClick={() => handleDelete(session.id)} className="hover:text-black transition-colors">
                                                                        <Trash2 size={12} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                            <h4 className="text-sm font-black text-white leading-tight">{session.title}</h4>
                                                        </div>

                                                        <div className="relative z-10 flex items-center gap-1 mt-auto">
                                                            <Clock size={10} className="text-white/70" />
                                                            <span className="text-[9px] font-bold text-white/70">{session.startTime} - {session.endTime}</span>
                                                        </div>

                                                        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                                    </motion.div>
                                                ) : (
                                                    <button
                                                        onClick={() => {
                                                            setFormData({ ...formData, day, startTime: slot.start, endTime: slot.end });
                                                            setIsModalOpen(true);
                                                        }}
                                                        className="w-full h-full rounded-2xl border-2 border-dashed border-white/5 hover:border-white/20 hover:bg-white/[0.02] transition-all flex items-center justify-center group/btn"
                                                    >
                                                        <Plus size={20} className="text-white/5 group-hover/btn:text-white/20 transition-colors" />
                                                    </button>
                                                )}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            className="absolute inset-0 bg-black/90 backdrop-blur-md"
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 30 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 30 }}
                            className="relative w-full max-w-lg bg-riot-obsidian border border-white/10 rounded-[3rem] p-12 overflow-hidden shadow-2xl"
                        >
                            <div className="absolute top-0 right-0 w-80 h-80 bg-logo-blue/10 blur-[80px] rounded-full -mr-40 -mt-40" />

                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-10">
                                    <h3 className="text-4xl font-black text-white tracking-tighter">
                                        {editingSession ? 'Modifier Séance' : 'Nouvelle Séance'}
                                    </h3>
                                    <button onClick={handleCloseModal} className="p-3 hover:bg-white/5 rounded-2xl transition-colors text-slate-500 hover:text-white">
                                        <X size={28} />
                                    </button>
                                </div>

                                <form onSubmit={handleSave} className="space-y-8">
                                    <div className="space-y-3">
                                        <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Titre de la séance</label>
                                        <input
                                            type="text"
                                            value={formData.title}
                                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                                            placeholder="ex: Algorithmique 101"
                                            required
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-logo-blue/40 transition-all placeholder:text-white/10 text-lg font-bold"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Jour</label>
                                            <select
                                                value={formData.day}
                                                onChange={e => setFormData({ ...formData, day: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-logo-blue/40 transition-all font-bold appearance-none bg-riot-obsidian"
                                            >
                                                {DAYS.map(d => <option key={d} value={d} className="bg-riot-obsidian">{d}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Type</label>
                                            <select
                                                value={formData.type}
                                                onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-logo-blue/40 transition-all font-bold appearance-none bg-riot-obsidian"
                                            >
                                                <option value="CLASS" className="bg-riot-obsidian">Cours</option>
                                                <option value="EXAM" className="bg-riot-obsidian">Examen</option>
                                                <option value="WORKSHOP" className="bg-riot-obsidian">Atelier</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Début</label>
                                            <select
                                                value={formData.startTime}
                                                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-logo-blue/40 transition-all font-bold appearance-none bg-riot-obsidian"
                                            >
                                                {TIME_SLOTS.map(t => <option key={t.start} value={t.start} className="bg-riot-obsidian">{t.start}</option>)}
                                            </select>
                                        </div>
                                        <div className="space-y-3">
                                            <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 ml-2">Fin</label>
                                            <select
                                                value={formData.endTime}
                                                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-8 py-5 text-white focus:outline-none focus:border-logo-blue/40 transition-all font-bold appearance-none bg-riot-obsidian"
                                            >
                                                {TIME_SLOTS.map(t => <option key={t.end} value={t.end} className="bg-riot-obsidian">{t.end}</option>)}
                                            </select>
                                        </div>
                                    </div>

                                    <motion.button
                                        type="submit"
                                        whileHover={{ backgroundColor: "rgba(0, 174, 239, 0.8)" }}
                                        whileTap={{ scale: 0.98 }}
                                        className="w-full py-6 bg-logo-blue text-white rounded-2xl font-black uppercase tracking-[0.3em] transition-all shadow-xl shadow-logo-blue/10 mt-6 text-sm relative overflow-hidden"
                                    >
                                        <div className="absolute inset-0 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-[1500ms] bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-[-20deg] pointer-events-none" />
                                        <span>Confirmer la planification</span>
                                    </motion.button>
                                </form>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminCalendar;
