import { motion } from 'framer-motion';
import ShinyText from '../bits/ShinyText';
import Aurora from '../bits/Aurora';

const Hero = ({ onStartLearning }: { onStartLearning: () => void }) => {
    return (
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-riot-obsidian pt-24 pb-20">
            {/* Background decoration */}
            <div className="absolute inset-0 z-0 pointer-events-none">
                <Aurora
                    colorStops={["#ffb400", "#00aeef", "#ffb400"]}
                    blend={0.5}
                />
                <div className="absolute inset-0 bg-gradient-to-b from-riot-obsidian/20 via-riot-obsidian/40 to-riot-obsidian" />
            </div>

            {/* Floating subtle blurs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                <motion.div
                    animate={{ y: [0, -30, 0], opacity: [0.1, 0.2, 0.1] }}
                    transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute top-[20%] right-[10%] w-[500px] h-[500px] bg-logo-blue/10 blur-[120px] rounded-full"
                />
                <motion.div
                    animate={{ y: [0, 40, 0], opacity: [0.1, 0.15, 0.1] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 2 }}
                    className="absolute bottom-[20%] left-[5%] w-[400px] h-[400px] bg-logo-yellow/10 blur-[100px] rounded-full"
                />
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-20">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, ease: [0.19, 1, 0.22, 1] }}
                >
                    <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/[0.03] backdrop-blur-3xl border border-white/10 mb-10 shadow-2xl">
                        <span className="w-2 h-2 rounded-full bg-logo-yellow animate-pulse" />
                        <ShinyText
                            text="Plateforme d'Apprentissage Pilotée par l'Intelligence"
                            className="text-[12px] font-black tracking-[0.3em] uppercase text-white/80"
                        />
                    </div>

                    <h1 className="text-6xl md:text-9xl font-black tracking-tighter mb-8 leading-[0.95] text-white">
                        Élevez Vos <br />
                        <span className="italic text-logo-yellow drop-shadow-[0_0_30px_rgba(255,180,0,0.3)]">Compétences</span>
                    </h1>

                    <p className="text-xl md:text-2xl text-slate-400 max-w-3xl mx-auto mb-16 font-medium leading-relaxed">
                        L'excellence éducative rencontre la technologie moderne.
                        Rejoignez <span className="text-white font-bold">EduPlus Academy</span> et transformez votre carrière avec une formation d'experts.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={onStartLearning}
                            className="w-full sm:w-auto px-12 py-5 bg-logo-yellow text-black rounded-2xl font-black text-xl shadow-[0_20px_50px_rgba(255,180,0,0.3)] hover:bg-white transition-all duration-200"
                        >
                            Commencer l'Apprentissage
                        </motion.button>
                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full sm:w-auto px-12 py-5 bg-white/5 backdrop-blur-md text-white border border-white/20 rounded-2xl font-bold text-xl hover:bg-white/10 hover:border-logo-blue/50 transition-all duration-200"
                        >
                            Explorer les Cours
                        </motion.button>
                    </div>

                    {/* Subtle Brand Mark */}
                    <div className="mt-32 opacity-20 pointer-events-none select-none">
                        <div className="text-sm font-black tracking-[1em] uppercase text-white/50 flex items-center justify-center gap-4">
                            <div className="h-px w-12 bg-white/20" />
                            EDUPLUS ACADEMY
                            <div className="h-px w-12 bg-white/20" />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default Hero;
