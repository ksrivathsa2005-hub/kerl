import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockService } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    Clock,
    AlertTriangle,
    ChevronLeft,
    ChevronRight,
    CheckCircle,
    XCircle,
    Eye,
    Send,
    Shield
} from 'lucide-react';

interface Question {
    id: number;
    questionText: string;
    optionA: string;
    optionB: string;
    optionC: string;
    optionD: string;
}

const QuizPage: React.FC = () => {
    const { quizId } = useParams();
    const navigate = useNavigate();

    const [quiz, setQuiz] = useState<any>(null);
    const [sessionId, setSessionId] = useState<number | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<number, string>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [tabSwitchCount, setTabSwitchCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [quizStarted, setQuizStarted] = useState(false);
    const [showWarning, setShowWarning] = useState(false);

    const tabSwitchRef = useRef(0);
    const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Load quiz and start session
    useEffect(() => {
        const init = async () => {
            try {
                const quizRes = await mockService.getQuiz(Number(quizId));
                setQuiz(quizRes.data);
                const total = quizRes.data.questions.length * quizRes.data.timePerQuestionSeconds;
                setTimeLeft(total);
            } catch {
                notify.error('Failed to load quiz');
                navigate('/applicant/mock');
            } finally {
                setLoading(false);
            }
        };
        init();
    }, [quizId]);

    // Tab visibility detection
    useEffect(() => {
        if (!quizStarted) return;

        const handleVisibilityChange = () => {
            if (document.hidden) {
                tabSwitchRef.current += 1;
                setTabSwitchCount(tabSwitchRef.current);
                setShowWarning(true);
                setTimeout(() => setShowWarning(false), 3000);

                // Report to backend
                if (sessionId) {
                    mockService.reportViolation(sessionId, tabSwitchRef.current).catch(() => {});
                }
            }
        };

        document.addEventListener('visibilitychange', handleVisibilityChange);
        return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
    }, [quizStarted, sessionId]);

    // Timer
    useEffect(() => {
        if (!quizStarted || timeLeft <= 0) return;

        timerRef.current = setInterval(() => {
            setTimeLeft(prev => {
                if (prev <= 1) {
                    clearInterval(timerRef.current!);
                    handleSubmit();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [quizStarted]);

    const startQuiz = async () => {
        try {
            const res = await mockService.startSession(Number(quizId));
            setSessionId(res.data.sessionId);
            setQuizStarted(true);
        } catch {
            notify.error('Failed to start session');
        }
    };

    const selectAnswer = (questionId: number, option: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: option }));
    };

    const handleSubmit = useCallback(async () => {
        if (submitting || !sessionId) return;
        setSubmitting(true);

        if (timerRef.current) clearInterval(timerRef.current);

        try {
            const answerList = Object.entries(answers).map(([qId, opt]) => ({
                questionId: parseInt(qId),
                selectedOption: opt as string
            }));

            const res = await mockService.submitAnswers(sessionId, answerList);
            notify.success(`Quiz submitted! Score: ${res.data.scorePercent}%`);

            // Navigate to video interview
            navigate(`/applicant/mock/video/${sessionId}`, {
                state: {
                    quizResult: res.data,
                    topic: quiz?.topic,
                    quizTitle: quiz?.title
                }
            });
        } catch {
            notify.error('Failed to submit quiz');
            setSubmitting(false);
        }
    }, [answers, sessionId, submitting, quiz, navigate]);

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
            </div>
        );
    }

    if (!quiz) return null;

    const questions: Question[] = quiz.questions;
    const currentQ = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;
    const progress = (answeredCount / questions.length) * 100;

    // Pre-quiz instructions screen
    if (!quizStarted) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white flex items-center justify-center px-4">
                <div className="max-w-lg w-full bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-8 text-center">
                    <div className="bg-indigo-500/20 p-4 rounded-2xl inline-block mb-6">
                        <Shield className="w-10 h-10 text-indigo-400" />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">{quiz.title}</h2>
                    <p className="text-gray-500 dark:text-slate-400 mb-6">Proctored Mock Interview — MCQ Quiz</p>

                    <div className="text-left space-y-3 text-sm text-gray-700 dark:text-slate-300 bg-white dark:bg-slate-800/50 rounded-xl p-4 mb-6">
                        <div className="flex items-start gap-2">
                            <AlertTriangle className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
                            <span>This is a proctored quiz. <strong className="text-amber-400">Tab switches will be detected and reported.</strong></span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Clock className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                            <span>{questions.length} questions × {quiz.timePerQuestionSeconds}s = <strong>{formatTime(questions.length * quiz.timePerQuestionSeconds)}</strong> total time</span>
                        </div>
                        <div className="flex items-start gap-2">
                            <Eye className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                            <span>After the quiz, you'll record a 90-second video interview.</span>
                        </div>
                    </div>

                    <button
                        onClick={startQuiz}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3 rounded-xl transition-all"
                    >
                        Start Quiz
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white">
            {/* Tab switch warning overlay */}
            {showWarning && (
                <div className="fixed inset-0 bg-red-900/80 z-50 flex items-center justify-center backdrop-blur-sm">
                    <div className="text-center">
                        <AlertTriangle className="w-16 h-16 text-red-400 mx-auto mb-4" />
                        <h2 className="text-2xl font-bold text-red-200">Tab Switch Detected!</h2>
                        <p className="text-red-300 mt-2">Warning #{tabSwitchCount} — This will be reported to the reviewer.</p>
                    </div>
                </div>
            )}

            {/* Top Bar */}
            <div className="sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border-b border-gray-200 dark:border-slate-800 z-40">
                <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
                            {quiz.topic} — Q {currentIndex + 1}/{questions.length}
                        </span>
                        {tabSwitchCount > 0 && (
                            <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full">
                                ⚠ {tabSwitchCount} tab switch{tabSwitchCount > 1 ? 'es' : ''}
                            </span>
                        )}
                    </div>
                    <div className={`flex items-center gap-2 font-mono text-lg font-bold ${timeLeft < 60 ? 'text-red-400' : timeLeft < 180 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        <Clock className="w-5 h-5" />
                        {formatTime(timeLeft)}
                    </div>
                </div>
                {/* Progress bar */}
                <div className="h-1 bg-gray-200 dark:bg-slate-800">
                    <div className="h-full bg-indigo-500 transition-all duration-300" style={{ width: `${progress}%` }} />
                </div>
            </div>

            {/* Question Area */}
            <div className="max-w-3xl mx-auto px-4 py-8">
                <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-8">
                    <h3 className="text-xl font-semibold mb-6 leading-relaxed">
                        {currentQ.questionText}
                    </h3>

                    <div className="space-y-3">
                        {['A', 'B', 'C', 'D'].map((opt) => {
                            const optionText = currentQ[`option${opt}` as keyof Question] as string;
                            const isSelected = answers[currentQ.id] === opt;

                            return (
                                <button
                                    key={opt}
                                    onClick={() => selectAnswer(currentQ.id, opt)}
                                    className={`w-full text-left p-4 rounded-xl border transition-all flex items-center gap-3
                                        ${isSelected
                                            ? 'border-indigo-500 bg-indigo-500/10 text-white'
                                            : 'border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800/30 text-gray-700 dark:text-slate-300 hover:border-gray-300 dark:hover:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-800/50'
                                        }`}
                                >
                                    <span className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold shrink-0
                                        ${isSelected ? 'bg-indigo-500 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-slate-400'}`}>
                                        {opt}
                                    </span>
                                    <span>{optionText}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex items-center justify-between mt-6">
                    <button
                        onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                        disabled={currentIndex === 0}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                    >
                        <ChevronLeft className="w-4 h-4" /> Previous
                    </button>

                    {currentIndex < questions.length - 1 ? (
                        <button
                            onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-200 dark:bg-slate-800 text-gray-700 dark:text-slate-300 hover:bg-gray-300 dark:hover:bg-slate-700 transition-all"
                        >
                            Next <ChevronRight className="w-4 h-4" />
                        </button>
                    ) : (
                        <button
                            onClick={handleSubmit}
                            disabled={submitting}
                            className="flex items-center gap-2 px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold disabled:opacity-50 transition-all"
                        >
                            <Send className="w-4 h-4" />
                            {submitting ? 'Submitting...' : 'Submit Quiz'}
                        </button>
                    )}
                </div>

                {/* Question Navigator */}
                <div className="mt-8 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-xl p-4">
                    <p className="text-xs text-gray-500 dark:text-slate-500 mb-3">Question Navigator — {answeredCount}/{questions.length} answered</p>
                    <div className="flex flex-wrap gap-2">
                        {questions.map((q: Question, idx: number) => (
                            <button
                                key={q.id}
                                onClick={() => setCurrentIndex(idx)}
                                className={`w-9 h-9 rounded-lg text-sm font-medium transition-all
                                    ${idx === currentIndex
                                        ? 'bg-indigo-500 text-white ring-2 ring-indigo-400/50'
                                        : answers[q.id]
                                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                            : 'bg-gray-200 dark:bg-slate-800 text-gray-500 dark:text-slate-500 border border-gray-200 dark:border-slate-700'
                                    }`}
                            >
                                {idx + 1}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizPage;