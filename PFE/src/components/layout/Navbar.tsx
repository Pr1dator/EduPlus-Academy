import { motion } from 'framer-motion';

const Logo = () => (
    <div className="flex items-center gap-2 group">
        <div className="relative w-10 h-10">
            {/* Top Swooshes */}
            <svg viewBox="0 0 100 100" className="absolute -top-1 -right-1 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500">
                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
            </svg>

            {/* Main Icon Shape (Abstract T/S) */}
            <div className="absolute inset-0 bg-white rounded-xl flex items-center justify-center font-black text-xl text-riot-obsidian shadow-lg group-hover:shadow-logo-blue/20 transition-all">
                E
            </div>

            {/* Bottom Swooshes */}
            <svg viewBox="0 0 100 100" className="absolute -bottom-2 -left-2 w-8 h-8 opacity-80 group-hover:scale-110 transition-transform duration-500 rotate-180">
                <path d="M10,50 Q40,10 90,40" fill="none" stroke="var(--color-logo-blue)" strokeWidth="8" strokeLinecap="round" />
                <path d="M20,60 Q50,20 80,50" fill="none" stroke="var(--color-logo-yellow)" strokeWidth="8" strokeLinecap="round" />
            </svg>
        </div>
        <div className="flex flex-col leading-none">
            <span className="text-lg font-black tracking-tighter text-white">
                EDU <span className="text-logo-yellow">PLUS</span>
            </span>
            <span className="text-[10px] font-serif italic text-logo-blue tracking-widest pl-1">
                Academy
            </span>
        </div>
    </div>
);

const Navbar = ({ onJoinPortal }: { onJoinPortal: () => void }) => {
    return (
        <div className="fixed top-6 left-0 right-0 z-50 px-4">
            <nav className="max-w-7xl mx-auto bg-riot-obsidian/40 backdrop-blur-2xl border border-white/10 h-20 rounded-3xl px-6 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
                <a href="/" className="hover:opacity-80 transition-opacity">
                    <Logo />
                </a>

                <div className="hidden md:flex items-center space-x-8">
                    {[
                        { label: 'Packs', href: '#packs' },
                        { label: 'Cours', href: '#courses' },
                        { label: 'Solutions', href: '#solutions' },
                        { label: 'Mentors', href: '#mentors' }
                    ].map((item) => (
                        <a
                            key={item.label}
                            href={item.href}
                            className="text-sm font-semibold text-slate-400 hover:text-white transition-all hover:scale-105"
                        >
                            {item.label}
                        </a>
                    ))}
                    <div className="h-6 w-[1px] bg-white/10 mx-2" />
                    <button
                        onClick={() => window.location.href = '/signup'}
                        className="text-sm font-black uppercase tracking-widest text-slate-400 hover:text-white transition-colors"
                    >
                        S'inscrire
                    </button>
                    <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={onJoinPortal}
                        className="px-6 py-2.5 bg-logo-yellow text-black font-black text-sm rounded-xl hover:bg-white transition-all shadow-lg"
                    >
                        Connexion
                    </motion.button>
                </div>

                {/* Mobile Menu Button (Placeholder) */}
                <button className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5">
                    <div className="w-6 h-0.5 bg-white rounded-full" />
                    <div className="w-6 h-0.5 bg-logo-yellow rounded-full" />
                    <div className="w-6 h-0.5 bg-white rounded-full" />
                </button>
            </nav>
        </div>
    );
};

export default Navbar;
