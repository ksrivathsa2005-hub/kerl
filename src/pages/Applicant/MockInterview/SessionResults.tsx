import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { mockService, BACKEND_URL } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    CheckCircle,
    XCircle,
    Award,
    Clock,
    AlertTriangle,
    ArrowLeft,
    Video,
    BarChart3,
    MessageSquare,
    Eye,
    ChevronDown,
    ChevronUp
} from 'lucide-react';

const SessionResults: React.FC = () => {
    const { sessionId } = useParams();
    const navigate = useNavigate();
    const [session, setSession] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [showAnswers, setShowAnswers] = useState(false);

    useEffect(() => {
        fetchSession();
    }, [sessionId]);

    const fetchSession = async () => {
        try {
            const res = await mockService.getSessionDetail(Number(sessionId));
            setSession(res.data);
        } catch {
            notify.error('Failed to load session details');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
            </div>
        );
    }

    if (!session) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950 text-gray-500 dark:text-slate-400">
                Session not found.
            </div>
        );
    }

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

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white py-8 px-4">
            <div className="max-w-4xl mx-auto">
                {/* Back button */}
                <button
                    onClick={() => navigate('/applicant/mock/sessions')}
                    className="flex items-center gap-2 text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-white mb-6 transition-colors"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to My Sessions
                </button>

                {/* Header */}
                <div className="flex items-start justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">{session.quizTitle}</h1>
                        <p className="text-gray-500 dark:text-slate-400 mt-1">{session.topic} • {new Date(session.createdAt).toLocaleDateString()}</p>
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
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className={`border rounded-2xl p-6 text-center ${getScoreBg(session.quizScore || 0)}`}>
                        <BarChart3 className="w-6 h-6 mx-auto mb-2 text-indigo-400" />
                        <div className={`text-3xl font-bold ${getScoreColor(session.quizScore || 0)}`}>
                            {session.quizScore ?? '—'}%
                        </div>
                        <div className="text-sm text-gray-500 dark:text-slate-400 mt-1">Quiz Score</div>
                        <div className="text-xs text-gray-500 dark:text-slate-500">{session.totalQuestions} questions</div>
                    </div>
                    <div className={`border rounded-2xl p-6 text-center ${session.interviewScore != null ? getScoreBg(session.interviewScore) : 'bg-white dark:bg-slate-900/50 border-gray-200 dark:border-slate-800'}`}>
                        <Video className="w-6 h-6 mx-auto mb-2 text-purple-400" />
                        <div className={`text-3xl font-bold ${session.interviewScore != null ? getScoreColor(session.interviewScore) : 'text-gray-300 dark:text-slate-600'}`}>
                            {session.interviewScore ?? '—'}%
                        </div>
                        <div className="text-sm text-gray-500 dark:text-slate-400 mt-1">Interview Score</div>
                        <div className="text-xs text-gray-500 dark:text-slate-500">{session.interviewScore != null ? 'Reviewed' : 'Pending review'}</div>
                    </div>
                    <div className={`border rounded-2xl p-6 text-center ${session.finalScore != null ? getScoreBg(session.finalScore) : 'bg-white dark:bg-slate-900/50 border-gray-200 dark:border-slate-800'}`}>
                        <Award className="w-6 h-6 mx-auto mb-2 text-amber-400" />
                        <div className={`text-3xl font-bold ${session.finalScore != null ? getScoreColor(session.finalScore) : 'text-gray-300 dark:text-slate-600'}`}>
                            {session.finalScore ?? '—'}%
                        </div>
                        <div className="text-sm text-gray-500 dark:text-slate-400 mt-1">Final Score</div>
                        <div className="text-xs text-gray-500 dark:text-slate-500">60% quiz + 40% interview</div>
                    </div>
                </div>

                {/* Tab Switches Warning */}
                {session.tabSwitchCount > 0 && (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-6 flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
                        <div>
                            <span className="text-amber-400 font-medium">{session.tabSwitchCount} tab switch{session.tabSwitchCount > 1 ? 'es' : ''} detected</span>
                            <span className="text-gray-500 dark:text-slate-400 text-sm ml-2">during the quiz session</span>
                        </div>
                    </div>
                )}

                {/* Suggestion */}
                {session.suggestion && (
                    <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <MessageSquare className="w-5 h-5 text-indigo-400" />
                            <h3 className="font-semibold">Feedback & Suggestions</h3>
                        </div>
                        <div className="text-gray-700 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-wrap">
                            {session.suggestion}
                        </div>
                    </div>
                )}

                {/* Video */}
                {session.video && (
                    <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-6 mb-6">
                        <div className="flex items-center gap-2 mb-3">
                            <Video className="w-5 h-5 text-purple-400" />
                            <h3 className="font-semibold">Your Video Interview</h3>
                        </div>
                        <video
                            controls
                            className="w-full rounded-xl bg-black"
                            src={`${BACKEND_URL}${session.video.videoUrl}`}
                        />
                        {session.video.feedback && (
                            <div className="mt-3 bg-white dark:bg-slate-800/50 rounded-lg p-3">
                                <p className="text-xs text-gray-500 dark:text-slate-500 mb-1">Reviewer Feedback</p>
                                <p className="text-sm text-gray-700 dark:text-slate-300">{session.video.feedback}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Answers Section */}
                <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                    <button
                        onClick={() => setShowAnswers(!showAnswers)}
                        className="w-full flex items-center justify-between p-6 hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Eye className="w-5 h-5 text-indigo-400" />
                            <h3 className="font-semibold">Answer Breakdown</h3>
                            <span className="text-sm text-gray-500 dark:text-slate-500">({session.answers?.length || 0} answers)</span>
                        </div>
                        {showAnswers ? <ChevronUp className="w-5 h-5 text-gray-500 dark:text-slate-400" /> : <ChevronDown className="w-5 h-5 text-gray-500 dark:text-slate-400" />}
                    </button>

                    {showAnswers && session.answers && (
                        <div className="border-t border-gray-200 dark:border-slate-800 divide-y divide-gray-200 dark:divide-slate-800">
                            {session.answers.map((ans: any, idx: number) => (
                                <div key={idx} className="p-6">
                                    <div className="flex items-start gap-3 mb-3">
                                        <span className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                                            ans.isCorrect ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                                        }`}>
                                            {ans.isCorrect ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                        </span>
                                        <p className="font-medium text-sm">{ans.questionText}</p>
                                    </div>
                                    <div className="ml-9 space-y-1.5">
                                        {['A', 'B', 'C', 'D'].map(opt => {
                                            const optText = ans[`option${opt.toLowerCase()}`] || ans[`option${opt}`];
                                            const isCorrect = ans.correctOption === opt;
                                            const isSelected = ans.selectedOption === opt;
                                            return (
                                                <div
                                                    key={opt}
                                                    className={`text-sm px-3 py-1.5 rounded-lg flex items-center gap-2
                                                        ${isCorrect ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                                                          isSelected && !isCorrect ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                                                          'text-gray-500 dark:text-slate-500'}
                                                    `}
                                                >
                                                    <span className="font-medium w-5">{opt}.</span>
                                                    <span>{optText}</span>
                                                    {isCorrect && <CheckCircle className="w-3.5 h-3.5 ml-auto" />}
                                                    {isSelected && !isCorrect && <XCircle className="w-3.5 h-3.5 ml-auto" />}
                                                </div>
                                            );
                                        })}
                                        {ans.explanation && (
                                            <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 italic">💡 {ans.explanation}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SessionResults;