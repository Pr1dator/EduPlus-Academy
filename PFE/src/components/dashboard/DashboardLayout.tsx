import React, { type ReactNode } from 'react';
import Sidebar from './Sidebar';

interface DashboardLayoutProps {
    role: 'student' | 'trainer';
    children: ReactNode;
    activeItem: string;
    onItemClick: (id: string) => void;
    onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role, children, activeItem, onItemClick, onLogout }) => {
    return (
        <div className="flex min-h-screen bg-riot-obsidian text-white font-sans selection:bg-logo-blue/20">
            {/* Sidebar */}
            <Sidebar
                role={role}
                activeItem={activeItem}
                onItemClick={onItemClick}
                onLogout={onLogout}
            />

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto">
                {/* Header / Top Bar */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-10 sticky top-0 bg-riot-obsidian/80 backdrop-blur-xl z-20">
                    <div>
                        <h1 className="text-xl font-black uppercase tracking-tight">
                            {role === 'student' ? 'Espace Étudiant' : 'Portail Formateur'}
                        </h1>
                    </div>

                    <div className="flex items-center gap-6">
                        {/* Search Bar Placeholder */}
                        <div className="hidden md:flex bg-white/5 border border-white/10 rounded-xl px-4 py-2 w-64 items-center gap-2 group focus-within:border-white/20 transition-all">
                            <span className="text-slate-500">🔍</span>
                            <input
                                type="text"
                                placeholder="Rechercher..."
                                className="bg-transparent border-none focus:outline-none text-xs text-white placeholder:text-slate-600 w-full"
                            />
                        </div>

                        {/* Notifications */}
                        <button className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors">
                            <span className="text-lg">🔔</span>
                        </button>

                        {/* Profile */}
                        <div className="flex items-center gap-3 pl-6 border-l border-white/5">
                            <div className="text-right">
                                <p className="text-sm font-bold">Jean Dupont</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                    {role === 'student' ? 'Étudiant' : 'Formateur Expert'}
                                </p>
                            </div>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${role === 'student' ? 'bg-logo-blue' : 'bg-logo-yellow text-black'
                                }`}>
                                J
                            </div>
                        </div>
                    </div>
                </header>

                {/* Content Container */}
                <div className="p-10 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
