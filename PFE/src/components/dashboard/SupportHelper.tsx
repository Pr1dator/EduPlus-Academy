import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, X, MessageCircle } from 'lucide-react';
import SupportModal from './SupportModal';

const SupportHelper: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [showTooltip, setShowTooltip] = useState(false);

    // Only show for visitors (we might check auth state here, but the modal handles both)
    
    return (
        <>
            <div className="fixed bottom-6 left-6 z-[90]">
                <AnimatePresence>
                    {showTooltip && (
                        <motion.div
                            initial={{ opacity: 0, x: -20, scale: 0.8 }}
                            animate={{ opacity: 1, x: 0, scale: 1 }}
                            exit={{ opacity: 0, x: -20, scale: 0.8 }}
                            className="absolute bottom-full mb-4 left-0 bg-card border border-divider shadow-xl rounded-2xl p-4 w-48 text-center"
                        >
                            <p className="text-[11px] font-black uppercase tracking-widest text-logo-blue mb-1">Besoin d'aide ?</p>
                            <p className="text-[10px] text-subtle leading-tight">Consultez notre FAQ ou contactez l'admin.</p>
                            <div className="absolute top-full left-6 -mt-1 border-8 border-transparent border-t-card" />
                            <div className="absolute top-full left-6 -mt-0.5 border-8 border-transparent border-t-divider -z-10" />
                        </motion.div>
                    )}
                </AnimatePresence>

                <motion.button
                    onMouseEnter={() => setShowTooltip(true)}
                    onMouseLeave={() => setShowTooltip(false)}
                    onClick={() => setIsOpen(true)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center relative group overflow-hidden"
                >
                    <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <HelpCircle size={28} className="relative z-10 transition-transform group-hover:rotate-12" />
                    
                    {/* Ripple effect */}
                    <div className="absolute inset-0 rounded-2xl border-4 border-indigo-400/30 animate-ping opacity-0 group-hover:opacity-100" />
                </motion.button>
            </div>

            <SupportModal 
                isOpen={isOpen} 
                onClose={() => setIsOpen(false)} 
            />
        </>
    );
};

export default SupportHelper;
