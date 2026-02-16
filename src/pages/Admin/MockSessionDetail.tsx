import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { adminMockService, BACKEND_URL } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    ArrowLeft,
    CheckCircle,
    XCircle,
    AlertTriangle,
    Video,
    BarChart3,
    Award,
    Send,
    Eye,
    MessageSquare,
    Star
} from 'lucide-react';

const MockSessionDetail: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [interviewScore, setInterviewScore] = useState(0);
    const [feedback, setFeedback] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchSession();
    }, [id]);

    const fetchSession = async () => {
        try {
            const res = await adminMockService.getSessionDetail(Number(id));
            setSession(res.data);
            if (res.data.interviewScore != null) {
                setInterviewScore(res.data.interviewScore);
            }
            if (res.data.video?.feedback) {
                setFeedback(res.data.video.feedback);
            }
        } catch {
            notify.error('Failed to load session');
        } finally {
            setLoading(false);
        }
    };

    const handleReview = async () => {
        if (interviewScore < 0 || interviewScore > 100) {
            notify.error('Score must be between 0 and 100');
            return;
        }
        setSubmitting(true);
        try {
            const res = await adminMockService.reviewSession(Number(id), {
                interviewScore,
                feedback: feedback || undefined
            });
            notify.success(`Session reviewed! Final score: ${res.data.finalScore}%`);
            fetchSession(); // Refresh
        } catch {
            notify.error('Failed to review session');
        } finally {
            setSubmitting(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 70) return 'text-emerald-400';
        if (score >= 50) return 'text-amber-400';
        return 'text-red-400';
    };

    const getScoreBg = (score: number) => {
        if (score >= 70) return 'bg-emerald-500/10 border-emerald-500/20';
        if (score >= 50) return 'bg-amber-500/10 border-amber-500/20';
        return 'bg-red-500/10 border-red-500/20';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
            </div>
        );
    }

    if (!session) {
        return <div className="text-gray-500 dark:text-slate-400 text-center py-16">Session not found.</div>;
    }

    const correctCount = session.answers?.filter((a: any) => a.isCorrect).length || 0;
    const totalQ = session.answers?.length || 0;

    return (
        <div className="space-y-6">
            {/* Back */}
            <button
                onClick={() => navigate('/admin/mock-sessions')}
                className="flex items-center gap-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
                <ArrowLeft className="w-4 h-4" />
                Back to Sessions
            </button>

            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{session.quizTitle}</h1>
                    <p className="text-gray-500 dark:text-slate-400 mt-1">
                        {session.applicantName} ({session.applicantEmail}) • {session.topic}
                    </p>
                    <p className="text-gray-500 dark:text-slate-500 text-sm mt-1">
                        {new Date(session.createdAt).toLocaleString()}
                    </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    session.status === 'Reviewed' ? 'bg-emerald-500/20 text-emerald-400' :
                    session.status === 'Completed' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-amber-500/20 text-amber-400'
                }`}>
                    {session.status}
                </span>
            </div>

            {/* Score Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className={`border rounded-xl p-4 text-center ${session.quizScore != null ? getScoreBg(session.quizScore) : 'bg-white dark:bg-slate-800/50 border-gray-200 dark:border-slate-700'}`}>
                    <BarChart3 className="w-5 h-5 mx-auto mb-1 text-indigo-400" />
                    <div className={`text-2xl font-bold ${session.quizScore != null ? getScoreColor(session.quizScore) : 'text-gray-300 dark:text-slate-600'}`}>
                        {session.quizScore ?? '—'}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Quiz ({correctCount}/{totalQ})</div>
                </div>
                <div className={`border rounded-xl p-4 text-center ${session.interviewScore != null ? getScoreBg(session.interviewScore) : 'bg-white dark:bg-slate-800/50 border-gray-200 dark:border-slate-700'}`}>
                    <Video className="w-5 h-5 mx-auto mb-1 text-purple-400" />
                    <div className={`text-2xl font-bold ${session.interviewScore != null ? getScoreColor(session.interviewScore) : 'text-gray-300 dark:text-slate-600'}`}>
                        {session.interviewScore ?? '—'}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Interview</div>
                </div>
                <div className={`border rounded-xl p-4 text-center ${session.finalScore != null ? getScoreBg(session.finalScore) : 'bg-white dark:bg-slate-800/50 border-gray-200 dark:border-slate-700'}`}>
                    <Award className="w-5 h-5 mx-auto mb-1 text-amber-400" />
                    <div className={`text-2xl font-bold ${session.finalScore != null ? getScoreColor(session.finalScore) : 'text-gray-300 dark:text-slate-600'}`}>
                        {session.finalScore ?? '—'}%
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Final Score</div>
                </div>
                <div className={`border rounded-xl p-4 text-center ${session.tabSwitchCount > 2 ? 'bg-red-500/10 border-red-500/20' : 'bg-white dark:bg-slate-800/50 border-gray-200 dark:border-slate-700'}`}>
                    <AlertTriangle className="w-5 h-5 mx-auto mb-1 text-amber-400" />
                    <div className={`text-2xl font-bold ${session.tabSwitchCount > 2 ? 'text-red-400' : session.tabSwitchCount > 0 ? 'text-amber-400' : 'text-gray-300 dark:text-slate-600'}`}>
                        {session.tabSwitchCount}
                    </div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Tab Switches</div>
                </div>
            </div>

            {/* Video Section */}
            {session.video && (
                <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-4">
                        <Video className="w-5 h-5 text-purple-400" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">Interview Video</h3>
                    </div>
                    <video
                        controls
                        className="w-full rounded-xl bg-black max-h-[400px]"
                        src={`${BACKEND_URL}${session.video.videoUrl}`}
                    />
                </div>
            )}

            {/* Review Form (only if not yet reviewed, or allow re-review) */}
            <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4">
                    <Star className="w-5 h-5 text-amber-400" />
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                        {session.status === 'Reviewed' ? 'Update Review' : 'Review Session'}
                    </h3>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm text-gray-500 dark:text-slate-400 mb-1">Interview Score (0-100)</label>
                        <div className="flex items-center gap-4">
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={interviewScore}
                                onChange={e => setInterviewScore(Number(e.target.value))}
                                className="flex-1 h-2 bg-gray-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                            <input
                                type="number"
                                min="0"
                                max="100"
                                value={interviewScore}
                                onChange={e => setInterviewScore(Math.min(100, Math.max(0, Number(e.target.value))))}
                                className="w-20 px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-lg text-gray-900 dark:text-white text-center font-bold focus:outline-none focus:border-indigo-500"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm text-gray-500 dark:text-slate-400 mb-1">Video Feedback (optional)</label>
                        <textarea
                            value={feedback}
                            onChange={e => setFeedback(e.target.value)}
                            rows={3}
                            placeholder="Provide feedback on the applicant's video interview..."
                            className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-600 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 resize-none"
                        />
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500 dark:text-slate-500">
                            Final score = Quiz ({session.quizScore ?? 0}%) × 0.6 + Interview ({interviewScore}%) × 0.4 = <strong className="text-gray-900 dark:text-white">{Math.round((session.quizScore ?? 0) * 0.6 + interviewScore * 0.4)}%</strong>
                        </div>
                        <button
                            onClick={handleReview}
                            disabled={submitting}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all disabled:opacity-50"
                        >
                            <Send className="w-4 h-4" />
                            {submitting ? 'Submitting...' : session.status === 'Reviewed' ? 'Update Review' : 'Submit Review'}
                        </button>
                    </div>
                </div>
            </div>

            {/* Suggestion */}
            {session.suggestion && (
                <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl p-6">
                    <div className="flex items-center gap-2 mb-3">
                        <MessageSquare className="w-5 h-5 text-indigo-400" />
                        <h3 className="font-semibold text-gray-900 dark:text-white">Generated Suggestion</h3>
                    </div>
                    <div className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                        {session.suggestion}
                    </div>
                </div>
            )}

            {/* Answer Breakdown */}
            {session.answers && session.answers.length > 0 && (
                <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                    <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                        <div className="flex items-center gap-2">
                            <Eye className="w-5 h-5 text-indigo-400" />
                            <h3 className="font-semibold text-gray-900 dark:text-white">Answer Breakdown ({correctCount}/{totalQ} correct)</h3>
                        </div>
                    </div>
                    <div className="divide-y divide-gray-200 dark:divide-slate-700/50">
                        {session.answers.map((ans: any, idx: number) => (
                            <div key={idx} className="p-5">
                                <div className="flex items-start gap-3 mb-2">
                                    <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                        ans.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                                    }`}>
                                        {ans.isCorrect ? <CheckCircle className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                                    </span>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm text-gray-900 dark:text-white mb-2">{ans.questionText}</p>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                            {['A', 'B', 'C', 'D'].map(opt => {
                                                const optText = ans[`option${opt.toLowerCase()}`] || ans[`option${opt}`];
                                                const isCorrect = ans.correctOption === opt;
                                                const isSelected = ans.selectedOption === opt;
                                                return (
                                                    <div
                                                        key={opt}
                                                        className={`text-xs px-3 py-1.5 rounded-lg flex items-center gap-2
                                                            ${isCorrect ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                              isSelected && !isCorrect ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                              'text-gray-500 dark:text-slate-500 border border-transparent'}
                                                        `}
                                                    >
                                                        <span className="font-bold w-4">{opt}.</span>
                                                        <span className="truncate">{optText}</span>
                                                        {isCorrect && <CheckCircle className="w-3 h-3 ml-auto shrink-0" />}
                                                        {isSelected && !isCorrect && <XCircle className="w-3 h-3 ml-auto shrink-0" />}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {ans.explanation && (
                                            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 italic">💡 {ans.explanation}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default MockSessionDetail;