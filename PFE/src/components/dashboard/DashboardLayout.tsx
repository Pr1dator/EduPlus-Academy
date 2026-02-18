import React, { useState, type ReactNode } from 'react';
import Sidebar from './Sidebar';
import { Menu } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface DashboardLayoutProps {
    role: 'student' | 'trainer' | 'admin';
    children: ReactNode;
    activeItem: string;
    onItemClick: (id: string) => void;
    onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ role, children, activeItem, onItemClick, onLogout }) => {
    const { user } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="flex min-h-screen bg-riot-obsidian text-white font-sans selection:bg-logo-blue/20">
            {/* Overlay for mobile */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[25] lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <div className={`fixed inset-y-0 left-0 z-[30] transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
                }`}>
                <Sidebar
                    role={role}
                    activeItem={activeItem}
                    onItemClick={(id) => {
                        onItemClick(id);
                        setIsSidebarOpen(false); // Close on click for mobile
                    }}
                    onLogout={onLogout}
                    isOpen={isSidebarOpen}
                    onClose={() => setIsSidebarOpen(false)}
                />
            </div>

            {/* Main Content Area */}
            <main className="flex-1 overflow-y-auto print:overflow-visible">
                {/* Header / Top Bar */}
                <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 lg:px-10 sticky top-0 bg-riot-obsidian/80 backdrop-blur-xl z-20 no-print">
                    <div className="flex items-center gap-4">
                        {/* Mobile Toggle Button */}
                        <button
                            onClick={toggleSidebar}
                            className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors"
                        >
                            <Menu className="w-6 h-6" />
                        </button>

                        <h1 className="text-lg lg:text-xl font-black uppercase tracking-tight">
                            {role === 'student' ? 'Espace Étudiant' : role === 'trainer' ? 'Portail Formateur' : 'Console Administration'}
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
                        <button
                            onClick={() => onItemClick('notifications')}
                            className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-white/10 transition-colors relative group"
                        >
                            <span className="text-lg group-hover:scale-110 transition-transform">🔔</span>
                            {/* Optional: Add a simple indicator if there are unread notifications */}
                            <div className="absolute top-2 right-2 w-2 h-2 bg-logo-yellow rounded-full shadow-[0_0_10px_rgba(255,183,0,0.5)]" />
                        </button>

                        {/* Profile Link Header */}
                        <button
                            onClick={() => onItemClick('profile')}
                            className="flex items-center gap-3 pl-6 border-l border-white/5 hover:opacity-80 transition-opacity"
                        >
                            <div className="text-right hidden sm:block">
                                <p className="text-sm font-bold truncate max-w-[120px]">{user?.fullName || 'Utilisateur'}</p>
                                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                    {role === 'student' ? 'Étudiant' : role === 'trainer' ? 'Formateur' : 'Administrateur'}
                                </p>
                            </div>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-lg ${role === 'student' ? 'bg-logo-blue' : role === 'trainer' ? 'bg-logo-yellow text-black' : 'bg-riot-teal text-riot-obsidian'
                                }`}>
                                {user?.fullName?.charAt(0) || 'U'}
                            </div>
                        </button>
                    </div>
                </header>

                {/* Content Container */}
                <div className="p-10 max-w-7xl mx-auto print:p-0 print:max-w-none">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default DashboardLayout;
