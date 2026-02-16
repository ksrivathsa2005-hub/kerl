import React, { useState, useEffect } from 'react';
import { adminMockService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    Plus,
    Pencil,
    Trash2,
    X,
    Save,
    BookOpen,
    ChevronDown,
    ChevronUp,
    HelpCircle,
    Clock,
    CheckCircle
} from 'lucide-react';

interface QuizQuestion {
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
    correctOption: string;
    explanation: string;
}

const emptyQuestion: QuizQuestion = {
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctOption: 'A',
    explanation: ''
};

const QuizManager: React.FC = () => {
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingQuiz, setEditingQuiz] = useState<any>(null); // null = list view, object = form view
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [saving, setSaving] = useState(false);

    // Form state
    const [title, setTitle] = useState('');
    const [topic, setTopic] = useState('');
    const [timePerQuestion, setTimePerQuestion] = useState(60);
    const [isDefault, setIsDefault] = useState(false);
    const [questions, setQuestions] = useState<QuizQuestion[]>([{ ...emptyQuestion }]);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await adminMockService.getQuizzes();
            setQuizzes(res.data);
        } catch {
            notify.error('Failed to load quizzes');
        } finally {
            setLoading(false);
        }
    };

    const openCreateForm = () => {
        setTitle('');
        setTopic('');
        setTimePerQuestion(60);
        setIsDefault(false);
        setQuestions([{ ...emptyQuestion }]);
        setEditingQuiz({ isNew: true });
    };

    const openEditForm = async (quizId: number) => {
        try {
            const res = await adminMockService.getQuiz(quizId);
            const q = res.data;
            setTitle(q.title);
            setTopic(q.topic);
            setTimePerQuestion(q.timePerQuestionSeconds);
            setIsDefault(q.isDefault);
            setQuestions(q.questions.map((qq: any) => ({
                questionText: qq.questionText,
                optionA: qq.optionA,
                optionB: qq.optionB,
                optionC: qq.optionC,
                optionD: qq.optionD,
                correctOption: qq.correctOption,
                explanation: qq.explanation || ''
            })));
            setEditingQuiz({ isNew: false, id: quizId });
        } catch {
            notify.error('Failed to load quiz details');
        }
    };

    const handleSave = async () => {
        if (!title || !topic) {
            notify.error('Title and topic are required');
            return;
        }
        if (questions.length === 0) {
            notify.error('At least one question is required');
            return;
        }
        for (const q of questions) {
            if (!q.questionText || !q.optionA || !q.optionB || !q.optionC || !q.optionD) {
                notify.error('All question fields must be filled');
                return;
            }
        }

        setSaving(true);
        try {
            const data = {
                title,
                topic,
                timePerQuestionSeconds: timePerQuestion,
                isDefault,
                questions
            };

            if (editingQuiz.isNew) {
                await adminMockService.createQuiz(data);
                notify.success('Quiz created successfully');
            } else {
                await adminMockService.updateQuiz(editingQuiz.id, data);
                notify.success('Quiz updated successfully');
            }
            setEditingQuiz(null);
            fetchQuizzes();
        } catch {
            notify.error('Failed to save quiz');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (quizId: number) => {
        if (!confirm('Are you sure you want to delete this quiz?')) return;
        try {
            await adminMockService.deleteQuiz(quizId);
            notify.success('Quiz deleted');
            fetchQuizzes();
        } catch (err: any) {
            notify.error(err.response?.data || 'Cannot delete quiz');
        }
    };

    const addQuestion = () => {
        setQuestions(prev => [...prev, { ...emptyQuestion }]);
    };

    const removeQuestion = (idx: number) => {
        if (questions.length <= 1) {
            notify.error('At least one question is required');
            return;
        }
        setQuestions(prev => prev.filter((_, i) => i !== idx));
    };

    const updateQuestion = (idx: number, field: keyof QuizQuestion, value: string) => {
        setQuestions(prev => prev.map((q, i) => i === idx ? { ...q, [field]: value } : q));
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
            </div>
        );
    }

    // Form View
    if (editingQuiz) {
        return (
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {editingQuiz.isNew ? 'Create Quiz' : 'Edit Quiz'}
                    </h1>
                    <button
                        onClick={() => setEditingQuiz(null)}
                        className="flex items-center gap-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                    >
                        <X className="w-4 h-4" /> Cancel
                    </button>
                </div>

                {/* Quiz Info */}
                <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl p-6 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-500 dark:text-slate-400 mb-1">Title</label>
                            <input
                                type="text"
                                value={title}
                                onChange={e => setTitle(e.target.value)}
                                placeholder="e.g., Arrays & Strings Fundamentals"
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm text-gray-500 dark:text-slate-400 mb-1">Topic</label>
                            <select
                                value={topic}
                                onChange={e => setTopic(e.target.value)}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                            >
                                <option value="">Select topic...</option>
                                <option>Arrays</option>
                                <option>Graphs</option>
                                <option>Dynamic Programming</option>
                                <option>OOPS</option>
                                <option>DBMS</option>
                                <option>System Design</option>
                                <option>HR</option>
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm text-gray-500 dark:text-slate-400 mb-1">Time per question (seconds)</label>
                            <input
                                type="number"
                                min="10"
                                max="300"
                                value={timePerQuestion}
                                onChange={e => setTimePerQuestion(Number(e.target.value))}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                        <div className="flex items-end">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={isDefault}
                                    onChange={e => setIsDefault(e.target.checked)}
                                    className="w-4 h-4 accent-indigo-500"
                                />
                                <span className="text-sm text-gray-700 dark:text-slate-300">Mark as default quiz</span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Questions */}
                <div className="space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Questions ({questions.length})</h3>
                        <button
                            onClick={addQuestion}
                            className="flex items-center gap-2 text-sm bg-gray-200 dark:bg-slate-800 hover:bg-gray-300 dark:hover:bg-slate-700 text-gray-900 dark:text-white px-3 py-2 rounded-xl transition-all"
                        >
                            <Plus className="w-4 h-4" /> Add Question
                        </button>
                    </div>

                    {questions.map((q, idx) => (
                        <div key={idx} className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl p-5 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-gray-500 dark:text-slate-400">Question {idx + 1}</span>
                                <button
                                    onClick={() => removeQuestion(idx)}
                                    className="text-red-400 hover:text-red-300"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                            <textarea
                                value={q.questionText}
                                onChange={e => updateQuestion(idx, 'questionText', e.target.value)}
                                placeholder="Question text..."
                                rows={2}
                                className="w-full px-4 py-2.5 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
                            />
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {['A', 'B', 'C', 'D'].map(opt => (
                                    <div key={opt} className="flex items-center gap-2">
                                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                                            q.correctOption === opt ? 'bg-emerald-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400'
                                        }`}>{opt}</span>
                                        <input
                                            type="text"
                                            value={q[`option${opt}` as keyof QuizQuestion]}
                                            onChange={e => updateQuestion(idx, `option${opt}` as keyof QuizQuestion, e.target.value)}
                                            placeholder={`Option ${opt}`}
                                            className="flex-1 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-900 dark:text-white text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                ))}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs text-gray-500 dark:text-slate-500 mb-1">Correct Answer</label>
                                    <select
                                        value={q.correctOption}
                                        onChange={e => updateQuestion(idx, 'correctOption', e.target.value)}
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-900 dark:text-white text-sm focus:outline-none focus:border-indigo-500"
                                    >
                                        <option value="A">A</option>
                                        <option value="B">B</option>
                                        <option value="C">C</option>
                                        <option value="D">D</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-500 dark:text-slate-500 mb-1">Explanation (optional)</label>
                                    <input
                                        type="text"
                                        value={q.explanation}
                                        onChange={e => updateQuestion(idx, 'explanation', e.target.value)}
                                        placeholder="Why this is correct..."
                                        className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-900 dark:text-white text-sm placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Save Button */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-6 py-3 rounded-xl transition-all disabled:opacity-50"
                    >
                        <Save className="w-4 h-4" />
                        {saving ? 'Saving...' : editingQuiz.isNew ? 'Create Quiz' : 'Update Quiz'}
                    </button>
                </div>
            </div>
        );
    }

    // List View
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Quiz Manager</h1>
                    <p className="text-gray-500 dark:text-slate-400 mt-1">Create and manage MCQ quizzes for mock interviews</p>
                </div>
                <button
                    onClick={openCreateForm}
                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2.5 rounded-xl transition-all"
                >
                    <Plus className="w-4 h-4" /> New Quiz
                </button>
            </div>

            {quizzes.length === 0 ? (
                <div className="text-center py-16 bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl">
                    <BookOpen className="w-10 h-10 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
                    <p className="text-gray-500 dark:text-slate-400">No quizzes yet. Create your first quiz!</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {quizzes.map((quiz: any) => (
                        <div
                            key={quiz.id}
                            className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden"
                        >
                            <div
                                className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors"
                                onClick={() => setExpandedId(expandedId === quiz.id ? null : quiz.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="bg-indigo-500/20 p-2 rounded-lg">
                                        <BookOpen className="w-5 h-5 text-indigo-400" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-gray-900 dark:text-white">{quiz.title}</h3>
                                        <div className="flex items-center gap-3 mt-1 text-xs text-gray-500 dark:text-slate-500">
                                            <span>{quiz.topic}</span>
                                            <span>•</span>
                                            <span>{quiz.questionCount} questions</span>
                                            <span>•</span>
                                            <span>{quiz.timePerQuestionSeconds}s each</span>
                                            {quiz.isDefault && (
                                                <>
                                                    <span>•</span>
                                                    <span className="text-indigo-400">Default</span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); openEditForm(quiz.id); }}
                                        className="p-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(quiz.id); }}
                                        className="p-2 text-gray-500 dark:text-slate-400 hover:text-red-400 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                    {expandedId === quiz.id ? <ChevronUp className="w-4 h-4 text-gray-500 dark:text-slate-500" /> : <ChevronDown className="w-4 h-4 text-gray-500 dark:text-slate-500" />}
                                </div>
                            </div>

                            {expandedId === quiz.id && (
                                <div className="border-t border-gray-200 dark:border-slate-700 p-5 text-sm text-gray-500 dark:text-slate-400">
                                    <p>Created: {new Date(quiz.createdAt).toLocaleDateString()}</p>
                                    <p className="mt-1">Total time: {Math.round(quiz.questionCount * quiz.timePerQuestionSeconds / 60)} minutes</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default QuizManager;