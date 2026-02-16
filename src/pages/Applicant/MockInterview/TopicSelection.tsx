import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockService } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    BookOpen,
    Clock,
    HelpCircle,
    ArrowRight,
    Brain,
    Code,
    Database,
    Settings,
    Users,
    BarChart3,
    Layers
} from 'lucide-react';

const topicIcons: Record<string, React.ReactNode> = {
    'Arrays': <Code className="w-6 h-6" />,
    'Graphs': <Layers className="w-6 h-6" />,
    'Dynamic Programming': <Brain className="w-6 h-6" />,
    'OOPS': <Settings className="w-6 h-6" />,
    'DBMS': <Database className="w-6 h-6" />,
    'System Design': <BarChart3 className="w-6 h-6" />,
    'HR': <Users className="w-6 h-6" />,
};

const topicColors: Record<string, string> = {
    'Arrays': 'from-blue-500 to-cyan-500',
    'Graphs': 'from-purple-500 to-pink-500',
    'Dynamic Programming': 'from-amber-500 to-orange-500',
    'OOPS': 'from-green-500 to-emerald-500',
    'DBMS': 'from-red-500 to-rose-500',
    'System Design': 'from-indigo-500 to-violet-500',
    'HR': 'from-teal-500 to-cyan-500',
};

const TopicSelection: React.FC = () => {
    const navigate = useNavigate();
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const fetchQuizzes = async () => {
        try {
            const res = await mockService.getQuizzes();
            setQuizzes(res.data);
        } catch {
            notify.error('Failed to load quizzes');
        } finally {
            setLoading(false);
        }
    };

    const startQuiz = (quizId: number) => {
        navigate(`/applicant/mock/quiz/${quizId}`);
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="flex justify-between items-start mb-10">
                    <div className="flex-1">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full mb-4">
                            <BookOpen className="w-4 h-4 text-indigo-400" />
                            <span className="text-indigo-400 text-sm font-medium">Mock Interview Practice</span>
                        </div>
                        <h1 className="text-3xl font-bold mb-2">Choose a Topic</h1>
                        <p className="text-gray-500 dark:text-slate-400 max-w-xl">
                            Select a topic to start your proctored mock interview. You'll take an MCQ quiz followed by a video interview.
                        </p>
                    </div>
                    <button
                        onClick={() => navigate('/applicant/mock/results')}
                        className="ml-4 px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold rounded-xl transition-all whitespace-nowrap flex items-center gap-2"
                    >
                        <BarChart3 className="w-5 h-5" />
                        View Results
                    </button>
                </div>

                {/* Quiz Cards Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {quizzes.map((quiz: any) => (
                        <div
                            key={quiz.id}
                            className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-gray-300 dark:hover:border-slate-700 transition-all group"
                        >
                            <div className={`bg-gradient-to-r ${topicColors[quiz.topic] || 'from-slate-500 to-slate-600'} p-6`}>
                                <div className="flex items-center justify-between">
                                    <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm">
                                        {topicIcons[quiz.topic] || <HelpCircle className="w-6 h-6" />}
                                    </div>
                                    <span className="text-xs font-semibold bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                                        {quiz.questionCount} Questions
                                    </span>
                                </div>
                                <h3 className="text-xl font-bold mt-4">{quiz.title}</h3>
                                <p className="text-white/70 text-sm mt-1">{quiz.topic}</p>
                            </div>
                            <div className="p-6">
                                <div className="flex items-center gap-4 mb-4 text-sm text-gray-500 dark:text-slate-400">
                                    <div className="flex items-center gap-1.5">
                                        <Clock className="w-4 h-4" />
                                        <span>{quiz.timePerQuestionSeconds}s per question</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <HelpCircle className="w-4 h-4" />
                                        <span>{quiz.questionCount} MCQs</span>
                                    </div>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-slate-500 mb-4">
                                    Quiz + 90s Video Interview • Proctored
                                </div>
                                <button
                                    onClick={() => startQuiz(quiz.id)}
                                    className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all group-hover:shadow-lg group-hover:shadow-indigo-500/20"
                                >
                                    Start Mock Interview
                                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {quizzes.length === 0 && (
                    <div className="text-center py-16 text-gray-500 dark:text-slate-500">
                        <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No quizzes available yet. Check back later!</p>
                    </div>
                )}

                {/* Info Section */}
                <div className="mt-10 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-6">
                    <h3 className="font-semibold text-lg mb-3">How it works</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-500 dark:text-slate-400">
                        <div className="flex gap-3">
                            <div className="bg-indigo-500/20 text-indigo-400 w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0">1</div>
                            <div>
                                <p className="text-gray-900 dark:text-white font-medium">MCQ Quiz</p>
                                <p>Answer timed multiple-choice questions. Tab switches are monitored.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <div className="bg-purple-500/20 text-purple-400 w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0">2</div>
                            <div>
                                <p className="text-gray-900 dark:text-white font-medium">Video Interview</p>
                                <p>Record a 90-second self-introduction video using your webcam.</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <div className="bg-emerald-500/20 text-emerald-400 w-8 h-8 rounded-lg flex items-center justify-center font-bold shrink-0">3</div>
                            <div>
                                <p className="text-gray-900 dark:text-white font-medium">Review & Feedback</p>
                                <p>Admin reviews your session and provides personalized suggestions via email.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TopicSelection;