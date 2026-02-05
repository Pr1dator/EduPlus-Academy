import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';

const testimonials = [
    {
        name: 'Emna Sakka',
        role: 'Data Analyst at TechCorp',
        content: 'EduPlus Academy transformed my career. The BI module is unlike anything I’ve seen on other platforms.',
        avatar: 'https://i.pravatar.cc/150?u=sarah'
    },
    {
        name: 'Rahma Zouari',
        role: 'Software Engineer',
        content: 'The live sessions and direct mentor access made all the difference in mastering complex concepts.',
        avatar: 'https://i.pravatar.cc/150?u=michael'
    },
    {
        name: 'Khalil Loukil',
        role: 'Product Designer',
        content: 'Clean interface, high-quality content, and a community that actually supports you. Highly recommended!',
        avatar: 'https://i.pravatar.cc/150?u=elena'
    }
];

const Testimonials = () => {
    return (
        <section className="py-32 bg-riot-obsidian relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="text-center mb-24"
                >
                    <h2 className="text-sm font-black tracking-[0.3em] uppercase text-logo-yellow mb-6">Success Stories</h2>
                    <h3 className="text-5xl md:text-7xl font-black text-white tracking-tight mb-8">What our <span className="text-logo-blue italic">Students</span> say</h3>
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
                            className="p-12 rounded-[3rem] bg-white/[0.03] border border-white/10 relative group hover:bg-white/[0.06] transition-all duration-500 shadow-2xl backdrop-blur-3xl"
                        >
                            <Quote className="absolute top-10 right-10 w-12 h-12 text-logo-blue/10 group-hover:text-logo-yellow/20 group-hover:rotate-12 transition-all duration-500" />
                            <div className="flex items-center gap-5 mb-8">
                                <div className="relative">
                                    <img src={testimonial.avatar} alt={testimonial.name} className="w-16 h-16 rounded-2xl border-2 border-white/10 group-hover:border-logo-blue transition-colors duration-500 object-cover" />
                                    <div className="absolute -bottom-2 -right-2 w-6 h-6 bg-logo-yellow rounded-lg flex items-center justify-center shadow-xl transform scale-0 group-hover:scale-100 transition-transform duration-500 delay-100">
                                        <span className="text-[10px] font-black text-black">★</span>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-black text-xl text-white group-hover:text-logo-yellow transition-colors">{testimonial.name}</h4>
                                    <p className="text-[11px] text-logo-blue font-black tracking-widest uppercase mb-1">{testimonial.role}</p>
                                </div>
                            </div>
                            <p className="text-slate-400 italic leading-relaxed text-lg font-medium relative z-10">
                                "{testimonial.content}"
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
            {/* Ambient Background Glow */}
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-logo-yellow/5 blur-[150px] rounded-full pointer-events-none -z-10" />
        </section>
    );
};

export default Testimonials;
