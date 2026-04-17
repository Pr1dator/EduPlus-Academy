import { motion } from 'framer-motion';
import SpotlightCard from '../bits/SpotlightCard';
import { User, GraduationCap, BarChart3, Video } from 'lucide-react';

const features = [
    {
        title: 'Espace Étudiant',
        description: 'Suivez vos progrès, accédez aux cours (Vidéo, PDF, Audio) et participez aux quiz.',
        icon: <User className="w-8 h-8 text-logo-blue" />,
    },
    {
        title: 'Espace Formateur',
        description: 'Créez et gérez des cours, surveillez les performances des élèves et menez des sessions en direct.',
        icon: <GraduationCap className="w-8 h-8 text-logo-yellow" />,
    },
    {
        title: 'Cours en Direct',
        description: 'Sessions en direct intégrées avec support de relecture et chat en temps réel.',
        icon: <Video className="w-8 h-8 text-heading" />,
    },
    {
        title: 'Module de Décision BI',
        description: 'Analyses avancées pour évaluer la performance pédagogique et la santé financière.',
        icon: <BarChart3 className="w-8 h-8 text-logo-blue" />,
    },
];

const Features = () => {
    return (
        <section id="features" className="py-32 bg-surface relative overflow-hidden section-divider-top">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-20"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-blue mb-6">Capacités</h2>
                    <h3 className="text-5xl md:text-7xl font-black mb-8 text-heading tracking-tight">Tout en <span className="text-logo-yellow italic">Un Seul Endroit</span></h3>
                    <p className="text-body text-xl max-w-2xl mx-auto font-medium leading-relaxed">
                        Une boîte à outils simplifiée mais puissante conçue pour propulser votre centre de formation vers de nouveaux sommets.
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <SpotlightCard className="p-10 h-full border border-divider bg-card hover:bg-card-hover transition-all rounded-[2rem] shadow-2xl group overflow-hidden">
                                <div className="mb-10 w-16 h-16 rounded-2xl bg-surface border border-divider flex items-center justify-center transform group-hover:scale-115 group-hover:rotate-6 transition-all duration-500 shadow-xl group-hover:border-logo-yellow group-hover:shadow-[0_0_20px_rgba(255,180,0,0.2)]">
                                    {feature.icon}
                                </div>
                                <h3 className="text-3xl font-black mb-6 text-heading group-hover:text-logo-yellow transition-colors">{feature.title}</h3>
                                <p className="text-body leading-relaxed text-lg font-medium">
                                    {feature.description}
                                </p>
                                <div className="mt-8 w-12 h-1 bg-divider group-hover:bg-logo-yellow group-hover:w-full transition-all duration-700" />
                            </SpotlightCard>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
