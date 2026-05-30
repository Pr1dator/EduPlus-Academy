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
    const [aiLevel, setAiLevel] = useState('A1');
    const [aiQuestionCount, setAiQuestionCount] = useState(10);
    const [selectedTestIds, setSelectedTestIds] = useState<number[]>([]);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState<number[]>([]);

    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [tempTitle, setTempTitle] = useState('');

    const handleSaveTitle = async () => {
        if (!tempTitle || !selectedTest) return;
        try {
            await testService.updateTest(selectedTest.id, { title: tempTitle });
            setSelectedTest({ ...selectedTest, title: tempTitle });
            setTests(tests.map(t => t.id === selectedTest.id ? { ...t, title: tempTitle } : t));
            setIsEditingTitle(false);
            toast.success('Titre mis à jour avec succès');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la mise à jour du titre');
        }
    };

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
            setIsEditingTitle(false);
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

    const handleBulkDeleteTests = async () => {
        if (selectedTestIds.length === 0) return;
        if (!window.confirm(`Supprimer ${selectedTestIds.length} test(s) sélectionné(s) ?`)) return;
        try {
            await Promise.all(selectedTestIds.map((id) => testService.deleteTest(id)));
            if (selectedTest && selectedTestIds.includes(selectedTest.id)) {
                setSelectedTest(null);
            }
            setSelectedTestIds([]);
            fetchTests();
            toast.success('Tests supprimés');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la suppression multiple des tests');
        }
    };

    const handleAddQuestion = async (type: 'QCM' | 'OPEN_ENDED' = 'QCM') => {
        if (!selectedTest) return;
        const newQuestion = {
            questionText: type === 'QCM' ? 'Nouvelle Question QCM ?' : 'Nouvelle Question Ouverte ?',
            questionType: type,
            options: type === 'QCM' ? ['Option 1', 'Option 2', 'Option 3', 'Option 4'] : [],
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

    const handleBulkDeleteQuestions = async () => {
        if (!selectedTest || selectedQuestionIds.length === 0) return;
        if (!window.confirm(`Supprimer ${selectedQuestionIds.length} question(s) sélectionnée(s) ?`)) return;
        try {
            await Promise.all(selectedQuestionIds.map((id) => testService.deleteQuestion(id)));
            const updatedQuestions = selectedTest.questions.filter((q: any) => !selectedQuestionIds.includes(q.id));
            setSelectedTest({ ...selectedTest, questions: updatedQuestions });
            setSelectedQuestionIds([]);
            setEditingQuestionId(null);
            toast.success('Questions supprimées');
        } catch (error) {
            console.error(error);
            toast.error('Erreur lors de la suppression multiple des questions');
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !selectedTest) return;

        try {
            setImportLoading(true);
            await testService.importQuestions(selectedTest.id, {
                file,
                level: aiLevel,
                numberOfQuestions: aiQuestionCount
            });
            await handleSelectTest(selectedTest);
            toast.success('Questions générées depuis le PDF');
        } catch (error) {
            toast.error("Échec de la génération depuis PDF.");
        } finally {
            setImportLoading(false);
            e.target.value = '';
        }
    };

    const handleAIGenerate = async () => {
        if (!selectedTest) return;
        try {
            setImportLoading(true);
            await testService.importQuestions(selectedTest.id, {
                level: aiLevel,
                numberOfQuestions: aiQuestionCount
            });
            await handleSelectTest(selectedTest);
            toast.success('QCM généré avec IA');
        } catch (error) {
            toast.error('Échec de la génération IA');
        } finally {
            setImportLoading(false);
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
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xs font-black text-subtle uppercase tracking-[0.2em] flex items-center gap-2">
                            <FileText size={14} /> Catalogues de Tests
                        </h3>
                        {selectedTestIds.length > 0 && (
                            <button
                                onClick={handleBulkDeleteTests}
                                className="px-3 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-[11px] font-black uppercase tracking-widest hover:bg-red-500/20 transition-all"
                            >
                                Supprimer ({selectedTestIds.length})
                            </button>
                        )}
                    </div>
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
                                <div className="flex justify-between items-start mb-4 gap-3">
                                    <input
                                        type="checkbox"
                                        checked={selectedTestIds.includes(test.id)}
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedTestIds((prev) => [...prev, test.id]);
                                            } else {
                                                setSelectedTestIds((prev) => prev.filter((id) => id !== test.id));
                                            }
                                        }}
                                        className="mt-2 accent-riot-teal"
                                    />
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
                                    {isEditingTitle ? (
                                        <div className="flex items-center gap-2 mb-1">
                                            <input
                                                type="text"
                                                value={tempTitle}
                                                onChange={(e) => setTempTitle(e.target.value)}
                                                className="bg-card border border-divider text-heading font-black px-3 py-1 rounded-xl text-lg w-full max-w-md focus:border-riot-teal outline-none"
                                            />
                                            <button
                                                onClick={handleSaveTitle}
                                                className="p-2 bg-riot-teal text-riot-obsidian rounded-xl hover:scale-105 transition-all"
                                                title="Enregistrer"
                                            >
                                                <Save size={14} />
                                            </button>
                                            <button
                                                onClick={() => setIsEditingTitle(false)}
                                                className="p-2 text-subtle hover:text-heading transition-colors"
                                                title="Annuler"
                                            >
                                                <X size={14} />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2 group/title mb-1">
                                            <h3 className="text-2xl font-black text-heading tracking-tighter uppercase italic">{selectedTest.title}</h3>
                                            <button
                                                onClick={() => {
                                                    setTempTitle(selectedTest.title);
                                                    setIsEditingTitle(true);
                                                }}
                                                className="p-1.5 text-subtle hover:text-riot-teal transition-colors opacity-0 group-hover/title:opacity-100"
                                                title="Modifier le titre"
                                            >
                                                <Edit3 size={14} />
                                            </button>
                                        </div>
                                    )}
                                    <p className="text-xs font-black text-subtle uppercase tracking-[0.2em]">
                                        {selectedTest.language === 'FRENCH' ? 'Français' :
                                            selectedTest.language === 'ENGLISH' ? 'Anglais' :
                                                selectedTest.language === 'ITALIAN' ? 'Italien' :
                                                    selectedTest.language === 'SPANISH' ? 'Espagnol' :
                                                        selectedTest.language === 'GERMAN' ? 'Allemand' : selectedTest.language} • Placement Evaluation
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <select
                                        value={aiLevel}
                                        onChange={(e) => setAiLevel(e.target.value)}
                                        className="bg-card border border-divider text-heading font-black py-2.5 px-4 rounded-xl transition-all text-xs uppercase tracking-tighter"
                                    >
                                        <option value="A1">A1</option>
                                        <option value="A2">A2</option>
                                        <option value="B1">B1</option>
                                        <option value="B2">B2</option>
                                        <option value="C1">C1</option>
                                        <option value="C2">C2</option>
                                    </select>
                                    <input
                                        type="number"
                                        min={1}
                                        max={40}
                                        value={aiQuestionCount}
                                        onChange={(e) => setAiQuestionCount(Math.max(1, Math.min(40, Number(e.target.value) || 1)))}
                                        className="w-24 bg-card border border-divider text-heading font-black py-2.5 px-3 rounded-xl transition-all text-xs"
                                        title="Nombre de questions"
                                    />
                                    <button
                                        onClick={handleAIGenerate}
                                        disabled={importLoading}
                                        className="flex items-center gap-2 bg-riot-teal text-riot-obsidian font-black py-2.5 px-6 rounded-xl hover:bg-riot-teal/90 transition-all text-xs uppercase tracking-tighter disabled:opacity-50"
                                    >
                                        {importLoading ? 'Génération...' : 'Générer IA'}
                                    </button>
                                    <label className="flex items-center gap-2 bg-riot-teal/10 border border-riot-teal/20 text-riot-teal font-black py-2.5 px-6 rounded-xl hover:bg-riot-teal/20 transition-all text-xs cursor-pointer uppercase tracking-tighter">
                                        <Upload size={14} />
                                        {importLoading ? 'Importation...' : 'Importer PDF + Générer'}
                                        <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf" disabled={importLoading} />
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
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleAddQuestion('QCM')}
                                            className="flex items-center gap-2 bg-card border border-divider text-heading font-black py-2.5 px-4 rounded-xl hover:bg-elevated transition-all text-[10px] uppercase tracking-tighter"
                                        >
                                            <Plus size={12} /> QCM
                                        </button>
                                        <button
                                            onClick={() => handleAddQuestion('OPEN_ENDED')}
                                            className="flex items-center gap-2 bg-card border border-divider text-heading font-black py-2.5 px-4 rounded-xl hover:bg-elevated transition-all text-[10px] uppercase tracking-tighter"
                                        >
                                            <Plus size={12} /> Ouverte
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {selectedTest.questions && selectedTest.questions.length > 0 && (
                                    <div className="flex justify-end">
                                        {selectedQuestionIds.length > 0 && (
                                            <button
                                                onClick={handleBulkDeleteQuestions}
                                                className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500 text-xs font-black uppercase tracking-widest hover:bg-red-500/20 transition-all"
                                            >
                                                Supprimer Questions ({selectedQuestionIds.length})
                                            </button>
                                        )}
                                    </div>
                                )}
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
                                                <input
                                                    type="checkbox"
                                                    checked={selectedQuestionIds.includes(q.id)}
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedQuestionIds((prev) => [...prev, q.id]);
                                                        } else {
                                                            setSelectedQuestionIds((prev) => prev.filter((id) => id !== q.id));
                                                        }
                                                    }}
                                                    className="accent-riot-teal"
                                                />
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
                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Type de Question</label>
                                                    <select
                                                        value={editBuffer.questionType || 'QCM'}
                                                        onChange={(e) => setEditBuffer({ ...editBuffer, questionType: e.target.value })}
                                                        className="w-full bg-card border border-divider rounded-xl px-4 py-3 text-heading focus:border-riot-teal transition-all text-sm font-bold mb-4"
                                                    >
                                                        <option value="QCM">QCM (Choix Multiple)</option>
                                                        <option value="OPEN_ENDED">Question Ouverte</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs font-black text-subtle uppercase tracking-widest block mb-2">Texte de la Question</label>
                                                    <textarea
                                                        value={editBuffer.questionText}
                                                        onChange={(e) => setEditBuffer({ ...editBuffer, questionText: e.target.value })}
                                                        className="w-full bg-elevated border border-divider rounded-xl px-4 py-3 text-heading focus:border-riot-teal transition-all text-sm font-bold min-h-[80px]"
                                                    />
                                                </div>
                                                {editBuffer.questionType !== 'OPEN_ENDED' && (
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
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
                                                )}
                                            </div>
                                        ) : (
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${q.questionType === 'OPEN_ENDED' ? 'bg-purple-500/10 text-purple-400' : 'bg-logo-blue/10 text-logo-blue'}`}>
                                                        {q.questionType === 'OPEN_ENDED' ? 'Ouverte' : 'QCM'}
                                                    </span>
                                                </div>
                                                <p className="text-heading font-black mb-6 text-lg italic tracking-tight">{q.questionText}</p>
                                                
                                                {q.questionType !== 'OPEN_ENDED' ? (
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
                                                ) : (
                                                    <div className="p-4 rounded-xl border border-dashed border-divider-soft text-sm font-bold text-subtle italic bg-white/[0.02]">
                                                        L'étudiant devra rédiger une réponse libre à cette question.
                                                    </div>
                                                )}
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
                            className="bg-riot-obsidian border border-divider p-8 rounded-[2rem] w-full max-w-2xl relative z-10 shadow-2xl"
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
                                        <option value="FRENCH">Français</option>
                                        <option value="ENGLISH">Anglais</option>
                                        <option value="ITALIAN">Italien</option>
                                        <option value="SPANISH">Espagnol</option>
                                        <option value="GERMAN">Allemand</option>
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
