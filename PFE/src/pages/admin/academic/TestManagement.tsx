import React, { useState, useEffect } from 'react';
import {
    Plus,
    Trash2,
    FileText,
    Edit3,
    X,
    Upload,
    Save
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { testService } from '../../../services/testService';
import { toast } from 'react-hot-toast';

interface Test {
    id: number;
    title: string;
    language: string;
    isPublished: boolean;
    _count?: { questions: number };
}

const TestManagement: React.FC = () => {
    const [tests, setTests] = useState<Test[]>([]);
    const [selectedTest, setSelectedTest] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newTestTitle, setNewTestTitle] = useState('');
    const [newTestLang, setNewTestLang] = useState('FRENCH');

    const [editingQuestionId, setEditingQuestionId] = useState<number | null>(null);
    const [editBuffer, setEditBuffer] = useState<any>(null);
    const [importLoading, setImportLoading] = useState(false);

    useEffect(() => {
        fetchTests();
    }, []);

    const fetchTests = async () => {
        try {
            setLoading(true);
            const res = await testService.getTests();
            setTests(res.data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateTest = async () => {
        if (!newTestTitle) return;
        try {
            await testService.createTest({ title: newTestTitle, language: newTestLang });
            setNewTestTitle('');
            setIsCreating(false);
            fetchTests();
            toast.success('Test créé avec succès');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la création du test');
        }
    };

    const handleSelectTest = async (test: Test) => {
        try {
            const res = await testService.getTestById(test.id);
            setSelectedTest(res.data);
            setEditingQuestionId(null);
        } catch (error) {
            console.error(error);
        }
    };

    const handleTogglePublish = async (testId: number, currentStatus: boolean) => {
        try {
            await testService.updateTest(testId, { isPublished: !currentStatus });
            if (selectedTest?.id === testId) {
                setSelectedTest({ ...selectedTest, isPublished: !currentStatus });
            }
            fetchTests();
            toast.success(currentStatus ? 'Test dépublié' : 'Test publié');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors du changement de statut');
        }
    };

    const handleDeleteTest = async (testId: number) => {
        if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce test ? Cette action est irréversible.')) return;
        try {
            await testService.deleteTest(testId);
            if (selectedTest?.id === testId) {
                setSelectedTest(null);
            }
            fetchTests();
            toast.success('Test supprimé');
        } catch (error) {
            console.error(error);
            toast.error('Échec de la suppression du test.');
        }
    };

    const handleAddQuestion = async () => {
        if (!selectedTest) return;
        const newQuestion = {
            questionText: 'Nouvelle Question ?',
            options: ['Option 1', 'Option 2', 'Option 3', 'Option 4'],
            correctOption: 0,
            order: (selectedTest.questions?.length || 0) + 1
        };
        try {
            const res = await testService.addQuestion(selectedTest.id, newQuestion);
            const updatedTest = { ...selectedTest, questions: [...(selectedTest.questions || []), res.data] };
            setSelectedTest(updatedTest);
            startEditing(res.data);
            toast.success('Question ajoutée');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de l’ajout de la question');
        }
    };

    const startEditing = (question: any) => {
        setEditingQuestionId(question.id);
        setEditBuffer({ ...question });
    };

    const handleUpdateQuestion = async () => {
        if (!editBuffer) return;
        try {
            await testService.updateQuestion(editBuffer.id, editBuffer);
            const updatedQuestions = selectedTest.questions.map((q: any) =>
                q.id === editBuffer.id ? editBuffer : q
            );
            setSelectedTest({ ...selectedTest, questions: updatedQuestions });
            setEditingQuestionId(null);
            toast.success('Question mise à jour');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour de la question');
        }
    };

    const handleDeleteQuestion = async (id: number) => {
        try {
            await testService.deleteQuestion(id);
            const updatedQuestions = selectedTest.questions.filter((q: any) => q.id !== id);
            setSelectedTest({ ...selectedTest, questions: updatedQuestions });
            if (editingQuestionId === id) setEditingQuestionId(null);
            toast.success('Question supprimée');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la suppression de la question');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedTest) return;

        try {
            setImportLoading(true);
            await testService.importQuestions(selectedTest.id, file);
            toast.success("Fichier importé avec succès ! L'analyse IA sera bientôt disponible.", { duration: 5000 });
        } catch (error) {
            toast.error("Échec de l'importation.");
        } finally {
            setImportLoading(false);
            e.target.value = '';
        }
    };

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-4xl font-black text-heading mb-2">Tests de Niveau 🎓</h2>
                    <p className="text-body font-medium">Gérez les examens de placement pour les nouveaux étudiants.</p>
                </div>
                <button
                    onClick={() => setIsCreating(true)}
                    className="flex items-center gap-2 bg-riot-teal text-riot-obsidian font-black px-6 py-3 rounded-2xl hover:bg-riot-teal/90 transition-all uppercase tracking-tighter"
                >
                    <Plus size={20} />
                    Créer un Test
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Tests List */}
                <div className="space-y-4">
                    <h3 className="text-xs font-black text-subtle uppercase tracking-[0.2em] mb-4 flex items-center gap-2">
                        <FileText size={14} /> Catalogues de Tests
                    </h3>
                    {loading ? (
                        <div className="bg-card animate-pulse h-20 rounded-2xl border border-divider" />
                    ) : (
                        tests.map((test) => (
                            <motion.div
                                key={test.id}
                                whileHover={{ scale: 1.02 }}
                                onClick={() => handleSelectTest(test)}
                                className={`p-6 rounded-2xl border cursor-pointer transition-all ${selectedTest?.id === test.id
                                    ? 'bg-riot-teal/10 border-riot-teal'
                                    : 'bg-card border-divider hover:border-divider'
                                    }`}
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-10 h-10 rounded-xl bg-elevated flex items-center justify-center text-riot-teal font-black">
                                        {test.language === 'FRENCH' ? 'FR' :
                                            test.language === 'ENGLISH' ? 'EN' :
                                                test.language === 'ITALIAN' ? 'IT' :
                                                    test.language === 'SPANISH' ? 'ES' :
                                                        test.language === 'GERMAN' ? 'DE' : '??'}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleTogglePublish(test.id, test.isPublished);
                                            }}
                                            className={`px-3 py-1 rounded-full text-[11px] font-black uppercase flex items-center gap-1 border ${test.isPublished
                                                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                                : 'bg-riot-red/10 text-riot-red border-riot-red/20'
                                                }`}
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full ${test.isPublished ? 'bg-emerald-500' : 'bg-riot-red'}`} />
                                            {test.isPublished ? 'Publié' : 'Brouillon'}
                                        </button>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteTest(test.id);
                                            }}
                                            className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-all border border-red-500/20"
                                            title="Supprimer"
                                        >
                                            <Trash2 size={12} />
                                        </button>
                                    </div>
                                </div>
                                <h4 className="font-bold text-heading mb-1">{test.title}</h4>
                                <p className="text-xs text-subtle font-bold uppercase tracking-widest leading-relaxed">
                                    {test._count?.questions || 0} Questions • Langue: {test.language}
                                </p>
                            </motion.div>
                        ))
                    )}
                </div>

                {/* Test Detail / Questions Editor */}
                <div className="lg:col-span-2 space-y-6">
                    {selectedTest ? (
                        <div className="bg-card border border-divider rounded-[2.5rem] p-8">
                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                                <div>
                                    <h3 className="text-2xl font-black text-heading tracking-tighter mb-1 uppercase italic">{selectedTest.title}</h3>
                                    <p className="text-xs font-black text-subtle uppercase tracking-[0.2em]">
                                        {selectedTest.language === 'FRENCH' ? 'Français' :
                                            selectedTest.language === 'ENGLISH' ? 'Anglais' :
                                                selectedTest.language === 'ITALIAN' ? 'Italien' :
                                                    selectedTest.language === 'SPANISH' ? 'Espagnol' :
                                                        selectedTest.language === 'GERMAN' ? 'Allemand' : selectedTest.language} • Placement Evaluation
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <label className="flex items-center gap-2 bg-riot-teal/10 border border-riot-teal/20 text-riot-teal font-black py-2.5 px-6 rounded-xl hover:bg-riot-teal/20 transition-all text-xs cursor-pointer uppercase tracking-tighter">
                                        <Upload size={14} />
                                        {importLoading ? 'Importation...' : 'Importer (PDF/DOC)'}
                                        <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx" disabled={importLoading} />
                                    </label>
                                    <button
                                        onClick={() => handleTogglePublish(selectedTest.id, selectedTest.isPublished)}
                                        className={`flex items-center gap-2 font-black py-2.5 px-6 rounded-xl transition-all text-xs uppercase tracking-tighter border ${selectedTest.isPublished
                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500/20'
                                            : 'bg-riot-red/10 border-riot-red/30 text-riot-red hover:bg-riot-red/20'
                                            }`}
                                    >
                                        <div className={`w-1.5 h-1.5 rounded-full ${selectedTest.isPublished ? 'bg-emerald-500' : 'bg-riot-red'}`} />
                                        {selectedTest.isPublished ? 'Dépublier' : 'Publier le Test'}
                                    </button>
                                    <button
                                        onClick={handleAddQuestion}
                                        className="flex items-center gap-2 bg-card border border-divider text-heading font-black py-2.5 px-6 rounded-xl hover:bg-elevated transition-all text-xs uppercase tracking-tighter"
                                    >
                                        <Plus size={14} /> Question
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {selectedTest.questions?.map((q: any, idx: number) => (
                                    <motion.div
                                        key={q.id || idx}
                                        layout
                                        className={`rounded-2xl border transition-all ${editingQuestionId === q.id
                                            ? 'bg-elevated border-riot-teal/40 p-8 shadow-2xl'
                                            : 'bg-white/[0.03] border-divider-soft p-6 group hover:border-white/15'
                                            }`}
                                    >
                                        <div className="flex justify-between items-center mb-6">
                                            <span className="text-xs font-black text-riot-teal uppercase tracking-[0.3em]"># {idx + 1}</span>
                                            <div className="flex items-center gap-2">
                                                {editingQuestionId === q.id ? (
                                                    <>
                                                        <button onClick={() => setEditingQuestionId(null)} className="p-2 text-subtle hover:text-heading transition-colors"><X size={16} /></button>
                                                        <button onClick={handleUpdateQuestion} className="p-2 bg-riot-teal text-riot-obsidian rounded-lg hover:scale-105 transition-all"><Save size={16} /></button>
                                                    </>
                                                ) : (
                                                    <>
                                                        <button onClick={() => startEditing(q)} className="p-2 text-subtle hover:text-riot-teal transition-colors opacity-0 group-hover:opacity-100"><Edit3 size={16} /></button>
                                                        <button onClick={() => handleDeleteQuestion(q.id)} className="p-2 text-subtle hover:text-riot-red transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        {editingQuestionId === q.id ? (
                                            <div className="space-y-6">
                                                <div>
                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Question Text</label>
                                                    <textarea
                                                        value={editBuffer.questionText}
                                                        onChange={(e) => setEditBuffer({ ...editBuffer, questionText: e.target.value })}
                                                        className="w-full bg-elevated border border-divider rounded-xl px-4 py-3 text-heading focus:border-riot-teal transition-all text-sm font-bold min-h-[80px]"
                                                    />
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    {editBuffer.options.map((opt: string, optIdx: number) => (
                                                        <div key={optIdx} className="space-y-2">
                                                            <div className="flex items-center justify-between">
                                                                <label className="text-xs font-black text-subtle uppercase tracking-widest">Option {optIdx + 1}</label>
                                                                <button
                                                                    onClick={() => setEditBuffer({ ...editBuffer, correctOption: optIdx })}
                                                                    className={`text-[11px] font-black px-2 py-0.5 rounded-full border transition-all ${editBuffer.correctOption === optIdx ? 'bg-emerald-500/20 border-emerald-500 text-emerald-500' : 'bg-card border-divider text-slate-600'}`}
                                                                >
                                                                    CORRECTE
                                                                </button>
                                                            </div>
                                                            <input
                                                                type="text"
                                                                value={opt}
                                                                onChange={(e) => {
                                                                    const newOpts = [...editBuffer.options];
                                                                    newOpts[optIdx] = e.target.value;
                                                                    setEditBuffer({ ...editBuffer, options: newOpts });
                                                                }}
                                                                className="w-full bg-riot-obsidian border border-divider-soft rounded-xl px-4 py-3 text-heading focus:border-riot-teal transition-all text-xs"
                                                            />
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div>
                                                <p className="text-heading font-black mb-6 text-lg italic tracking-tight">{q.questionText}</p>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                                    {q.options.map((opt: string, optIdx: number) => (
                                                        <div
                                                            key={optIdx}
                                                            className={`p-4 rounded-xl border text-sm font-black uppercase tracking-wider transition-all ${optIdx === q.correctOption
                                                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-500'
                                                                : 'bg-card border-divider-soft text-subtle'
                                                                }`}
                                                        >
                                                            <span className="opacity-30 mr-2">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </motion.div>
                                ))}
                                {(!selectedTest.questions || selectedTest.questions.length === 0) && (
                                    <div className="text-center py-20 border-2 border-dashed border-divider-soft rounded-[3rem] text-slate-600 font-black italic uppercase tracking-widest opacity-50">
                                        Libérez votre créativité... ajoutez une question !
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-600 border-2 border-dashed border-divider-soft rounded-[2.5rem] py-24">
                            <FileText size={48} className="mb-4 opacity-20" />
                            <p className="font-bold italic">Sélectionnez un test pour modifier son contenu.</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal for creating test */}
            <AnimatePresence>
                {isCreating && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsCreating(false)}
                            className="absolute inset-0 bg-riot-obsidian/80 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="bg-riot-obsidian border border-divider p-8 rounded-[2rem] w-full max-w-lg relative z-10 shadow-2xl"
                        >
                            <h3 className="text-2xl font-black text-heading mb-6 uppercase tracking-tighter">Nouveau Test de Niveau</h3>
                            <div className="space-y-6">
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Titre du Test</label>
                                    <input
                                        type="text"
                                        value={newTestTitle}
                                        onChange={(e) => setNewTestTitle(e.target.value)}
                                        placeholder="Ex: Evaluation Initial Français"
                                        className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-riot-teal transition-all font-bold placeholder:text-heading/20"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Langue</label>
                                    <select
                                        value={newTestLang}
                                        onChange={(e) => setNewTestLang(e.target.value)}
                                        className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:outline-none focus:border-riot-teal transition-all font-bold appearance-none"
                                    >
                                        <option value="FRENCH" className="text-black">Français</option>
                                        <option value="ENGLISH" className="text-black">Anglais</option>
                                        <option value="ITALIAN" className="text-black">Italien</option>
                                        <option value="SPANISH" className="text-black">Espagnol</option>
                                        <option value="GERMAN" className="text-black">Allemand</option>
                                    </select>
                                </div>
                                <div className="flex gap-4 pt-4">
                                    <button
                                        onClick={() => setIsCreating(false)}
                                        className="flex-1 px-6 py-4 rounded-xl font-black bg-card text-body hover:text-heading transition-all uppercase text-xs"
                                    >
                                        Annuler
                                    </button>
                                    <button
                                        onClick={handleCreateTest}
                                        className="flex-1 px-6 py-4 rounded-xl font-black bg-riot-teal text-riot-obsidian hover:bg-riot-teal/90 transition-all uppercase text-xs"
                                    >
                                        Créer le Test
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default TestManagement;
