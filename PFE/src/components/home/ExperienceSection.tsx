import { motion } from 'framer-motion';
import { Smartphone, Laptop, Tablet, Globe } from 'lucide-react';

const ExperienceSection = () => {
    return (
        <section className="py-24 bg-surface relative overflow-hidden">
            {/* Background Glows */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none overflow-hidden">
                <div className="absolute top-[10%] left-[20%] w-[500px] h-[500px] bg-logo-blue/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[10%] right-[20%] w-[400px] h-[400px] bg-logo-yellow/10 blur-[100px] rounded-full" />
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">

                    {/* Image Side */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        viewport={{ once: true }}
                        className="relative group"
                    >
                        <div className="absolute -inset-4 bg-gradient-to-tr from-logo-blue/20 to-logo-yellow/20 rounded-[3rem] blur-2xl opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
                        <div className="relative rounded-[2.5rem] overflow-hidden border border-divider shadow-2xl">
                            <img
                                src="/lifestyle_mockup.png"
                                alt="EduPlus Platform Experience"
                                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-1000"
                            />
                            {/* Glassmorphism Badge */}
                            <div className="absolute bottom-8 left-8 right-8 p-6 bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl shadow-xl">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-full bg-logo-yellow flex items-center justify-center shadow-lg">
                                        <Globe className="text-black w-6 h-6" />
                                    </div>
                                    <div>
                                        <p className="text-white font-black text-sm uppercase tracking-widest">Connectivité Totale</p>
                                        <p className="text-white/70 text-xs font-medium">Votre académie vous suit partout.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>

                    {/* Content Side */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut", delay: 0.2 }}
                        viewport={{ once: true }}
                        className="space-y-8"
                    >
                        <div>
                            <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-blue mb-4">L'Expérience EduPlus</h2>
                            <h3 className="text-4xl md:text-6xl font-black text-heading leading-tight tracking-tight">
                                Vivez l'Excellence <br />
                                <span className="text-logo-yellow italic">Sans Limites</span>
                            </h3>
                        </div>

                        <p className="text-body text-xl font-medium leading-relaxed">
                            Nous avons conçu une interface qui s'adapte à votre rythme de vie. Que vous soyez sur ordinateur,
                            tablette ou mobile, profitez d'une fluidité absolue et d'un confort visuel inégalé.
                        </p>

                        <div className="grid grid-cols-2 gap-6 pb-4">
                            {[
                                { icon: <Laptop size={20} />, label: "Web Desktop" },
                                { icon: <Tablet size={20} />, label: "Tablette" },
                                { icon: <Smartphone size={20} />, label: "Mobile" },
                                { icon: <Globe size={20} />, label: "Anywhere" },
                            ].map((item, idx) => (
                                <div key={idx} className="flex items-center gap-3 p-4 rounded-xl bg-card border border-divider hover:border-logo-blue/30 transition-colors">
                                    <div className="text-logo-blue">{item.icon}</div>
                                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                                </div>
                            ))}
                        </div>

                        <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => window.location.href = '#features'}
                            className="px-10 py-5 bg-logo-blue text-white font-black rounded-2xl shadow-xl shadow-logo-blue/20 hover:bg-logo-blue/90 transition-all uppercase tracking-widest text-xs"
                        >
                            Découvrir les fonctionnalités
                        </motion.button>
                    </motion.div>

                </div>
            </div>
        </section>
    );
};

export default ExperienceSection;
