import { motion } from 'framer-motion';

const CTA = ({ onStartClicked }: { onStartClicked: () => void }) => {
    return (
        <section className="py-32 bg-surface relative overflow-hidden section-divider-top">
            <div className="absolute top-0 -left-20 w-[600px] h-[600px] bg-logo-blue/10 dark:bg-logo-blue/15 blur-[150px] rounded-full pointer-events-none" />
            <div className="absolute bottom-0 -right-20 w-[600px] h-[600px] bg-logo-yellow/10 dark:bg-logo-yellow/15 blur-[150px] rounded-full pointer-events-none" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="relative p-16 md:p-32 rounded-[5rem] overflow-hidden bg-card border border-divider-soft backdrop-blur-3xl text-center shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)]"
                >
                    <div className="absolute top-0 right-0 w-[400px] h-[400px] opacity-10 pointer-events-none translate-x-1/4 -translate-y-1/4">
                        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="var(--color-logo-yellow)" d="M44.7,-76.4C58.1,-69.2,69.2,-58.1,76.4,-44.7C83.6,-31.3,86.9,-15.6,85.1,-0.9C83.4,13.7,76.7,27.5,69,40.1C61.3,52.7,52.6,64.2,40.9,72.2C29.2,80.2,14.6,84.7,-0.7,85.9C-16,87.1,-32,85.1,-46.1,78.2C-60.2,71.3,-72.4,59.5,-80.4,45.3C-88.4,31.1,-92.2,14.6,-90.6,1C-88.9,-12.7,-81.9,-23.4,-73.4,-33C-64.9,-42.6,-54.9,-51.1,-43.5,-59.6C-32.1,-68.1,-19.3,-76.6,-2.8,-71.8C13.7,-67,27.5,-48.9,44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>
                    <div className="absolute bottom-0 left-0 w-[400px] h-[400px] opacity-5 pointer-events-none -translate-x-1/4 translate-y-1/4 rotate-180">
                        <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
                            <path fill="var(--color-logo-blue)" d="M44.7,-76.4C58.1,-69.2,69.2,-58.1,76.4,-44.7C83.6,-31.3,86.9,-15.6,85.1,-0.9C83.4,13.7,76.7,27.5,69,40.1C61.3,52.7,52.6,64.2,40.9,72.2C29.2,80.2,14.6,84.7,-0.7,85.9C-16,87.1,-32,85.1,-46.1,78.2C-60.2,71.3,-72.4,59.5,-80.4,45.3C-88.4,31.1,-92.2,14.6,-90.6,1C-88.9,-12.7,-81.9,-23.4,-73.4,-33C-64.9,-42.6,-54.9,-51.1,-43.5,-59.6C-32.1,-68.1,-19.3,-76.6,-2.8,-71.8C13.7,-67,27.5,-48.9,44.7,-76.4Z" transform="translate(100 100)" />
                        </svg>
                    </div>

                    <div className="relative z-10">
                        <h2 className="text-5xl md:text-7xl font-black mb-8 leading-[1.1] tracking-tight text-heading">
                            Prêt à <span className="text-logo-yellow italic">transformer</span> <br /> votre avenir ?
                        </h2>
                        <p className="text-body text-lg md:text-xl mb-12 max-w-2xl mx-auto font-medium leading-relaxed">
                            Accédez à nos <span className="text-logo-yellow font-bold">packs d'apprentissage</span> par cycles : <span className="text-logo-blue font-bold">Primaire, Collège, Secondaire et Langues.</span> Chaque pack est conçu par des experts pour garantir votre réussite académique.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                            <button
                                onClick={onStartClicked}
                                className="group relative px-10 py-5 bg-logo-yellow hover:bg-white text-black rounded-2xl font-black text-xl transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 shadow-[0_20px_50px_rgba(255,180,0,0.3)]"
                            >
                                Commencer Maintenant
                                <div className="absolute inset-0 rounded-2xl bg-white opacity-0 group-hover:opacity-20 transition-opacity" />
                            </button>
                            <button className="px-10 py-5 bg-elevated backdrop-blur-md text-heading border border-divider rounded-2xl font-bold text-xl hover:bg-card-hover transition-all duration-300"
                                onClick={() => window.location.href = '/packs'}>
                                Voir les Packs
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default CTA;
