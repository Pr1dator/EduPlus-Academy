import { motion } from 'framer-motion';
import Aurora from '../bits/Aurora';
import Plasma from '../bits/prism';
import { useTheme } from '../../context/ThemeContext';
import HeroCarousel from './HeroCarousel';

const Hero = () => {
    const { isDark } = useTheme();

    return (
        <section className="relative flex flex-col items-center justify-center overflow-hidden bg-surface pt-[120px] pb-16">
            {/* Background decoration - Theme Aware */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                {isDark ? (
                    <>
                        <Aurora
                            colorStops={["#ffb400", "#00aeef", "#ffb400"]}
                            blend={0.5}
                            amplitude={0.5}
                        />

                    </>
                ) : (
                    <>
                        {/* Subtle, elegant light mode aurora */}
                        <div className="absolute inset-0 opacity-30">
                            <Aurora
                                colorStops={["#ffb400", "#00aeef", "#ffb400"]}
                                blend={0.5}
                                amplitude={1.0}
                            />
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-b from-surface/10 via-surface/20 to-surface" />
                    </>
                )}
            </div>

            {/* Floating Educational Abstract Elements (Parallax) */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                {/* Abstract Book/Layers */}
                <motion.div
                    animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[15%] left-[5%] w-32 h-32 opacity-20 dark:opacity-40"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full text-logo-blue">
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                    </svg>
                </motion.div>

                {/* Abstract Atom / Logic */}
                <motion.div
                    animate={{ y: [0, 30, 0], rotate: [0, -10, 0] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                    className="absolute top-[25%] right-[10%] w-40 h-40 opacity-20 dark:opacity-40"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full text-logo-yellow">
                        <circle cx="12" cy="12" r="3" />
                        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(45 12 12)" />
                        <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(-45 12 12)" />
                    </svg>
                </motion.div>

                {/* Geometric Grid / Structural */}
                <motion.div
                    animate={{ y: [0, -15, 0], scale: [1, 1.05, 1] }}
                    transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute bottom-[20%] left-[15%] w-24 h-24 opacity-15 dark:opacity-30"
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="w-full h-full text-logo-blue">
                        <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                        <line x1="3" y1="9" x2="21" y2="9" />
                        <line x1="3" y1="15" x2="21" y2="15" />
                        <line x1="9" y1="3" x2="9" y2="21" />
                        <line x1="15" y1="3" x2="15" y2="21" />
                    </svg>
                </motion.div>

                {/* Subtle light blobs */}
                <motion.div
                    animate={{ y: [0, -40, 0], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[10%] right-[20%] w-[500px] h-[500px] bg-logo-blue/20 blur-[150px] rounded-full mix-blend-screen"
                />
                <motion.div
                    animate={{ y: [0, 40, 0], opacity: [0.1, 0.15, 0.1] }}
                    transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute bottom-[10%] left-[10%] w-[400px] h-[400px] bg-logo-yellow/20 blur-[120px] rounded-full mix-blend-screen"
                />
            </div>

            <div className="relative z-10 w-full max-w-[1600px] mx-auto px-6 sm:px-12 lg:px-32 flex flex-col items-center">

                {/* The main 3-slide Carousel */}
                <HeroCarousel />

                {/* Subtle Brand Mark (Watermark effect) */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.03] dark:opacity-[0.05] pointer-events-none select-none z-[-1]">
                    <div className="text-[15rem] md:text-[25rem] font-black tracking-tighter leading-none text-heading">
                        E+
                    </div>
                </div>
            </div>
        </section>
    );
};

export default Hero;
