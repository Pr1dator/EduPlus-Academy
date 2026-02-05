import { motion } from 'framer-motion';
import { User, Shield, GraduationCap } from 'lucide-react';

const stakeholderSolutions = [
    {
        id: 'student',
        title: 'Student Portal',
        description: 'Comprehensive course management with multi-modal learning paths, integrated assessment modules, and progress visualization.',
        icon: <User className="w-10 h-10" />,
        color: 'text-logo-blue',
        borderColor: 'border-logo-blue/20'
    },
    {
        id: 'trainer',
        title: 'Trainer Console',
        description: 'Optimized pedagogical tools for course creation, student performance monitoring, and real-time live class hosting.',
        icon: <GraduationCap className="w-10 h-10" />,
        color: 'text-logo-yellow',
        borderColor: 'border-logo-yellow/20'
    },
    {
        id: 'admin',
        title: 'Administrative Hub',
        description: 'Centralized governance for enrollment management, secure payment processing, and institutional health monitoring.',
        icon: <Shield className="w-10 h-10" />,
        color: 'text-white',
        borderColor: 'border-white/10'
    }
];

const Ecosystem = () => {
    return (
        <section className="py-32 bg-riot-obsidian relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-logo-blue/5 blur-[160px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-24"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Core Infrastructure</h2>
                    <h3 className="text-5xl md:text-7xl font-black mb-8 text-white tracking-tight">Academic <span className="text-logo-blue">Excellence</span></h3>
                    <div className="w-24 h-1.5 bg-logo-yellow/30 mx-auto rounded-full" />
                </motion.div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {stakeholderSolutions.map((space, index) => (
                        <motion.div
                            key={space.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.6 }}
                            viewport={{ once: true }}
                            className={`relative p-12 rounded-[2.5rem] bg-white/[0.03] border border-white/10 backdrop-blur-3xl hover:bg-white/[0.06] transition-all cursor-pointer group scale-100 hover:scale-[1.02] shadow-2xl flex flex-col h-full`}
                        >
                            <div className={`mb-8 ${space.color} transform group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 dropdown-shadow-2xl`}>
                                {space.icon}
                            </div>
                            <h4 className="text-3xl font-black mb-6 text-white group-hover:text-logo-yellow transition-colors">
                                {space.title}
                            </h4>
                            <p className="text-slate-400 leading-relaxed mb-10 text-lg font-medium">
                                {space.description}
                            </p>

                            <button className={`w-full py-5 border border-white/10 rounded-2xl font-black text-sm text-white hover:bg-white hover:text-black transition-all duration-300 mt-auto`}>
                                Explore Solution
                            </button>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Ecosystem;
