import { motion } from 'framer-motion';
import SpotlightCard from '../bits/SpotlightCard';
import { Clock, Star, ArrowRight } from 'lucide-react';

const courses = [
    {
        title: 'Analyse de Données Avancée',
        category: 'Data Science',
        duration: '12 Semaines',
        rating: 4.9,
        image: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?fm=jpg&q=60&w=3000&auto=format',
        color: 'from-logo-blue to-cyan-500'
    },
    {
        title: 'Maîtrise du Web Full-Stack',
        category: 'Développement',
        duration: '16 Semaines',
        rating: 5.0,
        image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800',
        color: 'from-logo-yellow to-orange-500'
    },
    {
        title: 'Stratégie Business Intelligence',
        category: 'Business',
        duration: '8 Semaines',
        rating: 4.8,
        image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
        color: 'from-white/20 to-white/10'
    }
];

const Courses = () => {
    return (
        <section id="courses" className="py-32 bg-riot-obsidian relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-20 gap-8">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="max-w-2xl"
                    >
                        <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Curriculum d'Experts</h2>
                        <h3 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-8">Programmes <span className="text-logo-blue italic">Populaires</span></h3>
                        <p className="text-slate-400 text-xl font-medium leading-relaxed">
                            Maîtrisez les compétences à forte demande grâce à notre curriculum dirigé par des experts, conçu pour une transformation de carrière massive.
                        </p>
                    </motion.div>
                    <motion.button
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="group flex items-center gap-3 text-logo-yellow font-black text-lg hover:text-white transition-all transform hover:scale-105"
                    >
                        Explorer Tous les Cours <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
                    </motion.button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {courses.map((course, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            viewport={{ once: true }}
                        >
                            <SpotlightCard className="relative overflow-hidden border border-white/10 bg-white/[0.02] flex flex-col h-full group rounded-[2.5rem] shadow-2xl hover:bg-white/[0.04] transition-all duration-500">
                                <div className="aspect-[16/10] relative overflow-hidden rounded-t-[2.5rem]">
                                    <img
                                        src={course.image}
                                        alt={course.title}
                                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 grayscale-[0.5] group-hover:grayscale-0"
                                    />
                                    <div className={`absolute top-6 left-6 px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase bg-gradient-to-r ${course.color} text-white shadow-xl`}>
                                        {course.category}
                                    </div>
                                </div>
                                <div className="p-10 flex flex-col flex-grow">
                                    <div className="flex items-center gap-6 text-xs font-bold text-slate-500 mb-6 uppercase tracking-widest">
                                        <span className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-lg"><Clock className="w-4 h-4 text-logo-blue" /> {course.duration}</span>
                                        <span className="flex items-center gap-2 bg-white/5 px-3 py-1 rounded-lg text-logo-yellow"><Star className="w-4 h-4 fill-logo-yellow border-none" /> {course.rating}</span>
                                    </div>
                                    <h4 className="text-2xl font-black mb-6 text-white group-hover:text-logo-yellow transition-colors leading-tight">{course.title}</h4>
                                    <div className="mt-auto pt-8 border-t border-white/5 flex items-center justify-between">
                                        <span className="text-white font-black text-lg group-hover:text-logo-blue transition-colors">S'inscrire au Programme</span>
                                        <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center group-hover:bg-logo-blue group-hover:rotate-45 transition-all duration-500">
                                            <ArrowRight className="w-6 h-6 text-white" />
                                        </div>
                                    </div>
                                </div>
                            </SpotlightCard>
                        </motion.div>
                    ))}
                </div>
            </div>
            {/* Background Accent */}
            <div className="absolute top-1/2 -right-64 w-[600px] h-[600px] bg-logo-blue/5 blur-[150px] rounded-full pointer-events-none" />
        </section>
    );
};

export default Courses;
