import { motion } from 'framer-motion';
import { Quote, User } from 'lucide-react';

const testimonials = [
    {
        name: 'Emna Sakka',
        role: 'Data Analyst chez TechCorp',
        content: 'EduPlus Academy a transformé ma carrière. Le module BI ne ressemble à rien de ce que j\'ai vu sur d\'autres plateformes.',
    },
    {
        name: 'Rahma Zouari',
        role: 'Ingénieure Logiciel',
        content: 'Les sessions en direct et l\'accès direct aux mentors ont fait toute la différence pour maîtriser des concepts complexes.',
    },
    {
        name: 'Khalil Loukil',
        role: 'Product Designer',
        content: 'Interface propre, contenu de haute qualité et une communauté qui vous soutient réellement. Hautement recommandé !',
    }
];

const DefaultUserAvatar = () => (
    <div className="relative w-16 h-16 group/avatar">
        <div className="absolute inset-0 bg-elevated rounded-2xl flex items-center justify-center border border-divider group-hover/avatar:border-logo-blue transition-all duration-500 shadow-xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-logo-blue/5 to-logo-yellow/5 opacity-0 group-hover/avatar:opacity-100 transition-opacity" />
            <User size={32} className="text-subtle group-hover/avatar:text-logo-blue transition-all duration-500 transform group-hover/avatar:scale-110" />
        </div>
        {/* Subtle decorative glow */}
        <div className="absolute -inset-1 bg-logo-blue/10 rounded-2xl blur-md opacity-0 group-hover/avatar:opacity-100 transition-opacity" />
    </div>
);

const Testimonials = () => {
    return (
        <section id="testimonials" className="py-32 bg-surface relative overflow-hidden section-divider-top">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-24"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Histoires de Réussite</h2>
                    <h3 className="text-5xl md:text-7xl font-black text-heading tracking-tight mb-8">Ce que disent nos <span className="text-logo-blue italic">Étudiants</span></h3>
                    <div className="w-24 h-1.5 bg-logo-blue/30 mx-auto rounded-full" />
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
                    {testimonials.map((testimonial, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, scale: 0.9 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.2, type: "spring", stiffness: 100 }}
                            viewport={{ once: true }}
                            className="p-12 rounded-[3rem] bg-card border border-divider relative group hover:bg-card-hover transition-all duration-500 shadow-2xl backdrop-blur-3xl"
                        >
                            <Quote className="absolute top-10 right-10 w-12 h-12 text-logo-blue/10 group-hover:text-logo-yellow/20 group-hover:rotate-12 transition-all duration-500" />
                            <div className="flex items-center gap-6 mb-8">
                                <div className="relative">
                                    <DefaultUserAvatar />
                                    <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-logo-yellow rounded-lg flex items-center justify-center shadow-xl transform scale-0 group-hover:scale-100 transition-transform duration-500 delay-100">
                                        <span className="text-[10px] font-black text-black">★</span>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-black text-xl text-heading group-hover:text-logo-yellow transition-colors">{testimonial.name}</h4>
                                    <p className="text-[11px] text-logo-blue font-black tracking-widest uppercase mb-1">{testimonial.role}</p>
                                </div>
                            </div>
                            <p className="text-body italic leading-relaxed text-lg font-medium relative z-10">
                                "{testimonial.content}"
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-logo-blue/5 dark:bg-logo-blue/10 blur-[150px] rounded-full pointer-events-none -z-10" />
        </section>
    );
};

export default Testimonials;
