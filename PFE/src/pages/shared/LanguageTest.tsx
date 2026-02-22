import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Languages,
    ChevronRight,
    ArrowRight,
    Loader2,
    ShieldCheck,
    Download,
    UploadCloud,
    FileText
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../lib/api';

const LanguageTest: React.FC = () => {
    const { refreshUser } = useAuth();
    const [step, setStep] = useState<'INTRO' | 'UPLOAD' | 'RESULT'>('INTRO');
    const [loading, setLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleSubmit = async () => {
        if (!selectedFile) return;
        setLoading(true);
        // Simulate file upload and evaluation
        setTimeout(async () => {
            try {
                await api.patch('/users/profile', {
                    languageLevel: 'ADVANCED',
                    isVerified: true
                });
                await refreshUser();
                setStep('RESULT');
            } catch (error) {
                console.error('Test submission failed', error);
            } finally {
                setLoading(false);
            }
        }, 3000);
    };

    return (
        <div className="min-h-screen bg-riot-obsidian flex flex-col items-center justify-center p-6 relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-96 bg-gradient-to-b from-logo-blue/10 to-transparent pointer-events-none" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-2xl bg-white/[0.03] border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl backdrop-blur-md"
            >
                <div className="p-10 md:p-14">
                    <AnimatePresence mode="wait">
                        {step === 'INTRO' && (
                            <motion.div
                                key="intro"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-center space-y-8"
                            >
                                <div className="w-24 h-24 rounded-[2rem] bg-logo-blue/20 flex items-center justify-center mx-auto mb-4">
                                    <Languages className="w-12 h-12 text-logo-blue" />
                                </div>
                                <div className="space-y-3">
                                    <h1 className="text-4xl font-black text-white">Test de Niveau</h1>
                                    <p className="text-slate-400 font-medium leading-relaxed">
                                        Ce test nous permettra d'évaluer vos compétences linguistiques.
                                        Le test est fourni par l'administration. Veuillez le télécharger, le remplir, puis l'importer pour que nous puissions analyser votre niveau.
                                    </p>
                                </div>
                                <div className="flex items-center justify-center gap-6 text-slate-500 font-bold text-[10px] uppercase tracking-widest">
                                    <div className="flex items-center gap-2"><FileText className="w-4 h-4" /> Analyse Documentaire</div>
                                </div>
                                <button
                                    onClick={() => setStep('UPLOAD')}
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-white font-black text-xl shadow-xl shadow-logo-blue/30"
                                >
                                    Continuer
                                </button>
                            </motion.div>
                        )}

                        {step === 'UPLOAD' && (
                            <motion.div
                                key="upload"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-10"
                            >
                                <div className="text-center space-y-3">
                                    <h2 className="text-2xl font-black text-white">Soumettre Votre Test</h2>
                                    <p className="text-slate-400 font-medium text-sm">
                                        Téléchargez le fichier du test, complétez-le, puis importez vos réponses cidessous.
                                    </p>
                                </div>

                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="p-6 rounded-[2rem] bg-white/5 border border-white/10 text-center space-y-4 flex flex-col items-center justify-center">
                                        <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-slate-300">
                                            <Download className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-sm">Test de l'Administration</h3>
                                            <p className="text-xs text-slate-500 font-medium mt-1">Format PDF</p>
                                        </div>
                                        <button className="px-6 py-2.5 rounded-full bg-white/10 text-white font-bold text-xs hover:bg-white/20 transition-colors">
                                            Télécharger le Sujet
                                        </button>
                                    </div>

                                    <div
                                        onClick={handleUploadClick}
                                        className={`p-6 rounded-[2rem] border-2 border-dashed transition-all cursor-pointer text-center space-y-4 flex flex-col items-center justify-center
                                            ${selectedFile
                                                ? 'bg-logo-blue/10 border-logo-blue/50'
                                                : 'bg-white/5 border-white/10 hover:border-white/20'}`}
                                    >
                                        <input
                                            type="file"
                                            className="hidden"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                            accept=".pdf,.doc,.docx,.jpg,.png"
                                        />
                                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${selectedFile ? 'bg-logo-blue/20 text-logo-blue' : 'bg-white/5 text-slate-300'}`}>
                                            {selectedFile ? <FileText className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <h3 className={`font-bold text-sm ${selectedFile ? 'text-logo-blue' : 'text-white'}`}>
                                                {selectedFile ? 'Fichier Prêt' : 'Importer vos réponses'}
                                            </h3>
                                            <p className="text-xs text-slate-500 font-medium mt-1">
                                                {selectedFile ? selectedFile.name : 'Cliquez pour sélectionner'}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <button
                                    onClick={handleSubmit}
                                    disabled={!selectedFile || loading}
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-white font-black text-xl flex items-center justify-center gap-3 disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : "Soumettre pour Évaluation"}
                                    {!loading && <ChevronRight className="w-6 h-6" />}
                                </button>
                            </motion.div>
                        )}

                        {step === 'RESULT' && (
                            <motion.div
                                key="result"
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="text-center space-y-8"
                            >
                                <div className="w-32 h-32 rounded-full border-4 border-emerald-500/30 flex items-center justify-center mx-auto mb-10 p-2">
                                    <div className="w-full h-full rounded-full bg-emerald-500 flex flex-col items-center justify-center shadow-2xl shadow-emerald-500/50">
                                        <span className="text-[10px] uppercase font-black text-emerald-100">STATUT</span>
                                        <span className="text-xl font-black text-white mt-1">VALIDÉ</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <h2 className="text-4xl font-black text-white">Test Soumis !</h2>
                                    <p className="text-slate-400 font-medium">
                                        Vos réponses ont été reçues. Pour l'instant, vous avez un accès initial avec le niveau <span className="text-emerald-500 font-bold uppercase tracking-widest text-sm">C2</span> (Évaluation simulée). Vous avez maintenant accès à l'intégralité de la plateforme.
                                    </p>
                                </div>

                                <div className="p-8 rounded-[2rem] bg-white/[0.03] border border-white/10 flex items-center gap-6">
                                    <div className="w-14 h-14 rounded-2xl bg-logo-blue/10 flex items-center justify-center text-logo-blue">
                                        <ShieldCheck className="w-8 h-8" />
                                    </div>
                                    <div className="text-left">
                                        <div className="text-white font-bold">Dossier Complet</div>
                                        <div className="text-xs text-slate-500 font-medium">Compte vérifié avec succès</div>
                                    </div>
                                </div>

                                <button
                                    onClick={() => window.location.href = '/student-dashboard'}
                                    className="w-full py-5 rounded-2xl bg-logo-blue text-white font-black text-xl flex items-center justify-center gap-3"
                                >
                                    Accéder au Dashboard
                                    <ArrowRight className="w-6 h-6" />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
};

export default LanguageTest;
