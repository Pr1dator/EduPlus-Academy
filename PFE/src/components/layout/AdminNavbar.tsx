import React from 'react';
import { Search, Bell, User, Calendar, Filter } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminNavbar = () => {
    return (
        <header className="h-20 glass-panel border-b border-divider-soft sticky top-0 z-40 px-8 flex items-center justify-between">
            {/* Search Bar */}
            <div className="relative w-96 group">
                <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                    <Search size={18} className="text-heading/40 group-focus-within:text-riot-teal transition-colors" />
                </div>
                <input
                    type="text"
                    placeholder="Rechercher des utilisateurs, cours, factures..."
                    className="w-full bg-card border border-divider rounded-2xl py-2.5 pl-12 pr-4 text-sm focus:outline-none focus:border-riot-teal/50 focus:bg-white/[0.08] transition-all"
                />
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-6">
                {/* BI Filter / Date */}
                <div className="flex items-center bg-card border border-divider rounded-2xl px-4 py-2 space-x-3 cursor-pointer hover:bg-white/[0.08] transition-all">
                    <Calendar size={16} className="text-riot-teal" />
                    <span className="text-xs font-medium text-heading/60">Fév 2026 - Aujourd'hui</span>
                    <Filter size={14} className="text-heading/30" />
                </div>

                {/* Notifications */}
                <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="relative w-10 h-10 flex items-center justify-center bg-card border border-divider rounded-xl cursor-pointer hover:bg-white/[0.08] transition-all"
                >
                    <Bell size={20} className="text-heading/70" />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-riot-teal rounded-full animate-pulse shadow-[0_0_8px_rgba(20,184,166,1)]" />
                </motion.div>

                {/* Profile */}
                <div className="flex items-center space-x-3 pl-4 border-l border-divider">
                    <div className="text-right">
                        <p className="text-sm font-semibold text-heading uppercase tracking-tight font-heading">Admin EduPlus</p>
                        <p className="text-[10px] text-logo-yellow font-bold uppercase tracking-widest text-glow-yellow">Souverain</p>
                    </div>
                    <motion.div
                        whileHover={{ rotate: 10, scale: 1.1 }}
                        className="w-10 h-10 bg-gradient-to-br from-riot-blue to-logo-yellow rounded-xl flex items-center justify-center shadow-lg cursor-pointer border border-divider"
                    >
                        <User size={20} className="text-heading" />
                    </motion.div>
                </div>
            </div>
        </header>
    );
};

export default AdminNavbar;
