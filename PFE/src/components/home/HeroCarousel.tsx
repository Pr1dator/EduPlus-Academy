import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ShinyText from '../bits/ShinyText';

const slides = [
    {
        id: 1,
        tag: "Plateforme d'Apprentissage Pilotée par l'Intelligence",
        title: "Élevez Vos",
        highlight: "Compétences",
        description: "L'excellence éducative rencontre la technologie moderne. Rejoignez EduPlus Academy et transformez votre carrière avec une formation d'experts.",
        primaryCta: "Commencer l'Apprentissage",
        secondaryCta: "Explorer les Fonctionnalités",
        primaryAction: () => window.location.href = '/signup',
        secondaryAction: () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })
    },
    {
        id: 2,
        tag: "Technologie de Pointe",
        title: "IA & Apprentissage",
        highlight: "Adaptatif",
        description: "Notre moteur d'intelligence artificielle analyse votre progression pour vous recommander les cours et exercices les plus pertinents pour votre réussite.",
        primaryCta: "Découvrir l'IA",
        secondaryCta: "Voir nos packs",
        primaryAction: () => window.location.href = '/signup',
        secondaryAction: () => window.location.href = '/packs'
    },
    {
        id: 3,
        tag: "Communauté Grandissante",
        title: "Rejoignez l'Élite",
        highlight: "Académique",
        description: "Des milliers d'étudiants nous font déjà confiance pour atteindre leurs objectifs. Accédez à un réseau de formateurs experts et à un contenu de qualité.",
        primaryCta: "S'inscrire Maintenant",
        secondaryCta: "Témoignages",
        primaryAction: () => window.location.href = '/signup',
        secondaryAction: () => document.getElementById('testimonials')?.scrollIntoView({ behavior: 'smooth' })
    }
];

const HeroCarousel = () => {
    const [currentSlide, setCurrentSlide] = useState(0);
    const [direction, setDirection] = useState(1); // 1 forward, -1 backward

    const nextSlide = () => {
        setDirection(1);
        setCurrentSlide((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    };

    const goToSlide = (index: number) => {
        setDirection(index > currentSlide ? 1 : -1);
        setCurrentSlide(index);
    };

    useEffect(() => {
        const timer = setInterval(() => {
            nextSlide();
        }, 6000);
        return () => clearInterval(timer);
    }, [currentSlide]);

    const variants = {
        enter: (dir: number) => ({
            x: dir > 0 ? 100 : -100,
            opacity: 0
        }),
        center: {
            x: 0,
            opacity: 1
        },
        exit: (dir: number) => ({
            x: dir < 0 ? 100 : -100,
            opacity: 0
        })
    };

    return (
        <div className="relative w-full overflow-visible py-10">
            <div className="relative h-[550px] md:h-[650px] w-full flex items-center justify-center">
                <AnimatePresence custom={direction} mode="wait">
                    <motion.div
                        key={currentSlide}
                        custom={direction}
                        variants={variants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        transition={{ duration: 0.5, ease: "easeInOut" }}
                        className="absolute w-full px-4 sm:px-16 text-center"
                    >
                        <div className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-card backdrop-blur-3xl border border-divider mb-8 shadow-2xl">
                            <span className="w-2 h-2 rounded-full bg-logo-yellow animate-pulse" />
                            <ShinyText
                                text={slides[currentSlide].tag}
                                className="text-[12px] md:text-sm font-black tracking-[0.2em] md:tracking-[0.3em] uppercase text-body whitespace-nowrap"
                            />
                        </div>

                        <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter mb-8 leading-[0.9] text-heading">
                            {slides[currentSlide].title} <br className="hidden md:block" />
                            <span className="italic text-logo-yellow drop-shadow-[0_0_30px_rgba(255,180,0,0.3)]">{slides[currentSlide].highlight}</span>
                        </h1>

                        <p className="text-xl md:text-2xl text-body max-w-4xl mx-auto mb-16 font-medium leading-relaxed">
                            {slides[currentSlide].description}
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={slides[currentSlide].primaryAction}
                                className="w-full sm:w-auto px-10 py-4 bg-logo-yellow text-black rounded-2xl font-black text-lg shadow-[0_15px_30px_rgba(255,180,0,0.25)] hover:bg-white transition-all duration-200"
                            >
                                {slides[currentSlide].primaryCta}
                            </motion.button>
                            <motion.button
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={slides[currentSlide].secondaryAction}
                                className="w-full sm:w-auto px-10 py-4 bg-elevated backdrop-blur-md text-heading border border-divider rounded-2xl font-bold text-lg hover:bg-card-hover transition-all duration-200"
                            >
                                {slides[currentSlide].secondaryCta}
                            </motion.button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            </div>

            {/* Dots Pagination */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4">
                {slides.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => goToSlide(index)}
                        className={`transition-all duration-500 rounded-full h-2.5 ${
                            currentSlide === index
                                ? 'w-16 bg-logo-yellow shadow-[0_0_20px_rgba(255,180,0,0.6)]'
                                : 'w-4 bg-divider hover:bg-subtle'
                        }`}
                        aria-label={`Go to slide ${index + 1}`}
                    />
                ))}
            </div>
        </div>
    );
};

export default HeroCarousel;
