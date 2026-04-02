import { motion } from 'framer-motion';
import { User, GraduationCap } from 'lucide-react';

const stakeholderSolutions = [
    {
        id: 'student',
        title: 'Portail Étudiant',
        description: 'Gestion complète des cours avec des parcours d\'apprentissage multi-modaux, des modules d\'évaluation intégrés et une visualisation de la progression.',
        icon: <User className="w-10 h-10" />,
        color: 'text-logo-blue',
        borderColor: 'border-logo-blue/20'
    },
    {
        id: 'trainer',
        title: 'Console Formateur',
        description: 'Outils pédagogiques optimisés pour la création de cours, le suivi des performances des étudiants et l\'hébergement de cours en direct en temps réel.',
        icon: <GraduationCap className="w-10 h-10" />,
        color: 'text-logo-yellow',
        borderColor: 'border-logo-yellow/20'
    }
];

const Ecosystem = () => {
    return (
        <section className="py-16 bg-surface relative overflow-hidden section-divider-top">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-logo-blue/5 dark:bg-logo-blue/10 blur-[160px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-24"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Infrastructure Centrale</h2>
                    <h3 className="text-5xl md:text-7xl font-black mb-8 text-heading tracking-tight">Excellence <span className="text-logo-blue">Académique</span></h3>
                    <div className="w-24 h-1.5 bg-logo-yellow/30 mx-auto rounded-full" />
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-4xl mx-auto">
                    {stakeholderSolutions.map((space, index) => (
                        <motion.div
                            key={space.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.6 }}
                            viewport={{ once: true }}
                            className={`relative p-12 rounded-[2.5rem] bg-card border border-divider backdrop-blur-3xl hover:bg-card-hover transition-all cursor-pointer group scale-100 hover:scale-[1.02] shadow-2xl flex flex-col h-full`}
                        >
                            <div className={`mb-8 ${space.color} transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 dropdown-shadow-2xl`}>
                                {space.icon}
                            </div>
                            <h4 className="text-3xl font-black mb-6 text-heading group-hover:text-logo-yellow transition-colors">
                                {space.title}
                            </h4>
                            <p className="text-body leading-relaxed mb-10 text-lg font-medium">
                                {space.description}
                            </p>

                            <button
                                onClick={() => window.location.href = '/signup'}
                                className={`w-full py-5 border border-divider rounded-2xl font-black text-sm text-heading hover:bg-logo-yellow hover:text-black hover:border-logo-yellow transition-all duration-300 mt-auto`}
                            >
                                Commencer Maintenant
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Ecosystem;
