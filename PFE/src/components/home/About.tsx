import { motion, useInView, animate } from 'framer-motion';
import { Award, Users, Target, Zap, Layers, GraduationCap } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import api from '../../lib/api';

const StatCounter = ({ value, suffix = "" }: { value: number; suffix?: string }) => {
    const [displayValue, setDisplayValue] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true });

    useEffect(() => {
        if (isInView) {
            const controls = animate(0, value, {
                duration: 2,
                ease: "easeOut",
                onUpdate: (latest: number) => setDisplayValue(Math.floor(latest))
            });
            return () => controls.stop();
        }
    }, [isInView, value]);

    return <span ref={ref}>{displayValue}{suffix}</span>;
};

const About = () => {
    const [stats, setStats] = useState({
        totalUsers: 0,
        totalPacks: 0,
        activeSubscriptions: 0,
        successRate: 0,
        totalLevels: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAboutData = async () => {
            try {
                const response = await api.get('/stats/public');
                if (response.data) {
                    setStats(response.data);
                }
            } catch (error) {
                console.error('Failed to fetch about data:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchAboutData();
    }, []);

    const statsData = [
        { value: stats.totalUsers || 100, suffix: '+', label: 'Étudiants Formés', icon: Users },
        { value: stats.totalPacks || 50, suffix: '+', label: 'Packs', icon: Layers },
        { value: stats.successRate || 98, suffix: '%', label: 'Taux de Réussite', icon: Award },
        { value: stats.totalLevels || 4, suffix: '+', label: 'Cycles', icon: GraduationCap }
    ];

    const values = [
        {
            icon: Target,
            title: 'Excellence',
            description: 'Standards pédagogiques les plus élevés avec des instructeurs experts de l\'industrie',
            color: 'text-logo-yellow'
        },
        {
            icon: Zap,
            title: 'Innovation',
            description: 'Méthodes d\'apprentissage modernes et technologies de pointe',
            color: 'text-logo-blue'
        },
        {
            icon: Award,
            title: 'Impact',
            description: 'Carrières transformées et opportunités professionnelles garanties',
            color: 'text-logo-yellow'
        }
    ];

    const features = [
        '🎓 Tests de Niveau',
        '📚 Packs par Cycles',
        '🎯 Suivi Personnalisé',
        '📈 Progrès Garanti'
    ];

    return (
        <section id="about" className="py-32 bg-riot-obsidian relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-logo-blue/5 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-logo-yellow/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-20"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">À Propos</h2>
                    <h3 className="text-5xl md:text-7xl font-black text-heading tracking-tight mb-8">
                        Transformons <span className="text-logo-blue italic">l'Avenir</span> Ensemble
                    </h3>
                    <p className="text-body text-xl font-medium leading-relaxed max-w-3xl mx-auto">
                        Chez EDUPLUS Academy, nous croyons au pouvoir de l'éducation pour transformer des vies.
                        Notre mission est de fournir un apprentissage de classe mondiale accessible à tous.
                    </p>
                </motion.div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
                    {statsData.map((stat, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="text-center"
                        >
                            <div className="bg-card border border-divider rounded-2xl p-8 hover:bg-card-hover transition-all duration-500">
                                <stat.icon className="w-8 h-8 text-logo-yellow mx-auto mb-4" />
                                <div className="text-3xl md:text-4xl font-black text-heading mb-2">
                                    {loading ? '...' : (
                                        <StatCounter value={stat.value} suffix={stat.suffix} />
                                    )}
                                </div>
                                <div className="text-sm font-semibold text-body uppercase tracking-wider">{stat.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                    {values.map((value, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: index % 2 === 0 ? -20 : 20 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                            className="bg-card border border-divider rounded-3xl p-8 hover:bg-card-hover transition-all duration-500 group"
                        >
                            <div className={`w-16 h-16 rounded-2xl bg-elevated border border-divider flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                                <value.icon className={`w-8 h-8 ${value.color}`} />
                            </div>
                            <h4 className="text-xl font-black text-heading mb-4">{value.title}</h4>
                            <p className="text-body leading-relaxed">{value.description}</p>
                        </motion.div>
                    ))}
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="bg-gradient-to-r from-logo-blue/10 to-logo-yellow/10 rounded-3xl p-12 border border-divider"
                >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                        <div>
                            <h3 className="text-3xl font-black text-heading mb-6">
                                Notre Histoire, <span className="text-logo-yellow">Votre Succès</span>
                            </h3>
                            <p className="text-body leading-relaxed mb-6">
                                Notre plateforme offre des packs d'apprentissage structurés par cycles éducatifs :
                                Primaire, Collège, Secondaire, et Langues. Chaque pack est conçu par des experts
                                pour garantir une progression académique optimale avec un suivi personnalisé.
                            </p>
                            <p className="text-heading leading-relaxed mb-8">
                                Avec notre système de tests de niveau et de suivi de progression, chaque étudiant
                                bénéficie d'un parcours adapté à ses besoins spécifiques.
                            </p>
                            <div className="flex flex-wrap gap-4">
                                {features.map((feature, index: number) => (
                                    <div key={index} className="px-4 py-2 bg-elevated rounded-lg text-sm font-semibold text-heading">
                                        {feature}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className="relative">
                            <div className="aspect-square bg-gradient-to-br from-logo-blue/20 to-logo-yellow/20 rounded-3xl border border-divider flex items-center justify-center">
                                <div className="text-center">
                                    <div className="text-6xl font-black text-heading mb-4">EDU+</div>
                                    <div className="text-lg font-semibold text-logo-yellow">Academy</div>
                                    <div className="text-sm text-body mt-2">Excellence • Innovation • Impact</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default About;
