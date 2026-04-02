import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Languages,
    ArrowRight,
    Clock,
    Loader2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isLanguageCategory, packNameToLanguageCode } from '../../lib/utils';

interface VerificationGateProps {
    children: React.ReactNode;
}

const VerificationGate: React.FC<VerificationGateProps> = ({ children }) => {
    const { user, refreshUser } = useAuth();

    // If user is Admin or Trainer, bypass the verification gate
    if (user?.role === 'ADMIN' || user?.role === 'TRAINER') {
        return <>{children}</>;
    }

    // Check for ACTIVE language subscriptions that haven't been tested yet
    const testedLanguages = user?.testResults?.map((r: any) => r.language) || [];
    const hasUntestedActiveLanguages = user?.subscriptions?.some(
        (s: any) => {
            if (!isLanguageCategory(s.pack?.category)) return false;
            if (s.status !== 'ACTIVE') return false;
            const langCode = packNameToLanguageCode(s.pack?.name || '');
            return !langCode || !testedLanguages.includes(langCode);
        }
    );

    // If there are no untested active language packs, show dashboard
    if (!hasUntestedActiveLanguages) {
        return <>{children}</>;
    }

    // Student has ACTIVE language subscriptions but hasn't taken the test yet
    return (
        <div className="min-h-[80vh] flex items-center justify-center p-6">
            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl bg-card border border-divider rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-md"
            >
                <div className="p-10 md:p-14 text-center">
                    <motion.div
                        key="test-prompt"
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="space-y-8"
                    >
                        <div className="w-20 h-20 rounded-3xl bg-logo-blue/20 flex items-center justify-center mx-auto mb-6">
                            <Languages className="w-10 h-10 text-logo-blue" />
                        </div>
                        <div className="space-y-4">
                            <h2 className="text-4xl font-black text-heading">Test de Niveau Requis</h2>
                            <p className="text-body font-medium leading-relaxed">
                                Votre abonnement linguistique est actif ! Veuillez passer le test de placement (QCM) pour déterminer votre niveau et être affecté à un groupe.
                            </p>
                        </div>

                        <button
                            onClick={() => window.location.href = '/language-test'}
                            className="w-full py-5 rounded-2xl bg-logo-blue text-heading font-black text-xl shadow-xl shadow-logo-blue/30 flex items-center justify-center gap-3 group"
                        >
                            Passer le Test QCM
                            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export default VerificationGate;
