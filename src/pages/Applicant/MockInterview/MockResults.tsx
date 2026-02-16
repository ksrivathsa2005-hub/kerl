import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockService } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    ChevronRight,
    Calendar,
    CheckCircle,
    Clock,
    AlertCircle,
    HelpCircle,
    Loader,
    Award,
    Eye
} from 'lucide-react';

interface MockSessionResult {
    id: number;
    topic: string;
    quizTitle: string;
    quizScore?: number;
    totalQuestions?: number;
    interviewScore?: number;
    finalScore?: number;
    suggestion?: string;
    status: string;
    createdAt: string;
    submittedAt?: string;
    reviewedAt?: string;
    tabSwitchCount: number;
    hasVideo: boolean;
}

const MockResults: React.FC = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<MockSessionResult[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedId, setExpandedId] = useState<number | null>(null);
    const [filter, setFilter] = useState<'all' | 'reviewed' | 'pending'>('all');

    useEffect(() => {
        const fetchSessions = async () => {
            try {
                const res = await mockService.getMySessions();
                setSessions(res.data || []);
            } catch (err) {
                console.error("Failed to fetch sessions", err);
                notify.error("Failed to load mock interview results");
            } finally {
                setLoading(false);
            }
        };
        fetchSessions();
    }, []);

    const filteredSessions = sessions.filter(s => {
        if (filter === 'reviewed') return s.status === 'Reviewed';
        if (filter === 'pending') return s.status !== 'Reviewed';
        return true;
    });

    const formatDate = (dateString?: string) => {
        if (!dateString) return '—';
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getStatusColor = (status: string) => {
        return status === 'Reviewed'
            ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
            : 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800';
    };

    const getScoreColor = (score?: number) => {
        if (score === undefined || score === null) return 'text-gray-400 dark:text-slate-500';
        if (score >= 80) return 'text-emerald-600 dark:text-emerald-400';
        if (score >= 60) return 'text-amber-600 dark:text-amber-400';
        return 'text-red-600 dark:text-red-400';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-gray-50 dark:bg-slate-950">
                <div className="text-center">
                    <Loader className="w-10 h-10 text-indigo-600 dark:text-indigo-400 animate-spin mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-slate-400">Loading your mock interview results...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 py-8 px-4">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Mock Interview Results</h1>
                            <p className="text-gray-600 dark:text-slate-400">
                                Review your past mock interview sessions and their evaluations
                            </p>
                        </div>
                        <button
                            onClick={() => navigate('/applicant/mock')}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all"
                        >
                            <span>Take New Quiz</span>
                            <ChevronRight size={18} />
                        </button>
                    </div>

                    {/* Stats Summary */}
                    {sessions.length > 0 && (
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-lg p-4">
                                <div className="text-sm text-gray-600 dark:text-slate-400 mb-1">Total Sessions</div>
                                <div className="text-2xl font-bold text-gray-900 dark:text-white">{sessions.length}</div>
                            </div>
                            <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-lg p-4">
                                <div className="text-sm text-gray-600 dark:text-slate-400 mb-1">Reviewed</div>
                                <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                                    {sessions.filter(s => s.status === 'Reviewed').length}
                                </div>
                            </div>
                            <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-lg p-4">
                                <div className="text-sm text-gray-600 dark:text-slate-400 mb-1">Avg Final Score</div>
                                <div className={`text-2xl font-bold ${getScoreColor(
                                    Math.round(
                                        sessions
                                            .filter(s => s.finalScore !== null && s.finalScore !== undefined)
                                            .reduce((sum, s) => sum + (s.finalScore || 0), 0) / 
                                        (sessions.filter(s => s.finalScore !== null && s.finalScore !== undefined).length || 1)
                                    )
                                )}`}>
                                    {sessions.filter(s => s.finalScore !== null && s.finalScore !== undefined).length > 0
                                        ? Math.round(
                                            sessions
                                                .filter(s => s.finalScore !== null && s.finalScore !== undefined)
                                                .reduce((sum, s) => sum + (s.finalScore || 0), 0) / 
                                            (sessions.filter(s => s.finalScore !== null && s.finalScore !== undefined).length || 1)
                                        ) + '%'
                                        : '—'
                                    }
                                </div>
                            </div>
                            <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-lg p-4">
                                <div className="text-sm text-gray-600 dark:text-slate-400 mb-1">Pending Review</div>
                                <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                                    {sessions.filter(s => s.status !== 'Reviewed').length}
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Filter Buttons */}
                <div className="flex gap-2 mb-6">
                    {['all', 'reviewed', 'pending'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f as any)}
                            className={`px-4 py-2 rounded-lg font-medium transition-all ${
                                filter === f
                                    ? 'bg-indigo-600 text-white'
                                    : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-300 border border-gray-200 dark:border-slate-800 hover:border-gray-300 dark:hover:border-slate-700'
                            }`}
                        >
                            {f === 'all' ? 'All Sessions' : f === 'reviewed' ? 'Reviewed' : 'Pending Review'}
                        </button>
                    ))}
                </div>

                {/* Sessions List */}
                {filteredSessions.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-xl p-12 text-center">
                        <HelpCircle className="w-12 h-12 text-gray-300 dark:text-slate-700 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-slate-400 text-lg mb-4">
                            No {filter !== 'all' ? filter + ' ' : ''}mock interview sessions found
                        </p>
                        <button
                            onClick={() => navigate('/applicant/mock')}
                            className="inline-flex items-center gap-2 px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-all"
                        >
                            Start Your First Quiz
                            <ChevronRight size={16} />
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredSessions.map((session) => (
                            <div
                                key={session.id}
                                className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-xl overflow-hidden hover:shadow-lg dark:hover:bg-slate-900/70 transition-all"
                            >
                                {/* Main Row */}
                                <div
                                    className="p-6 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800/30 transition-colors"
                                    onClick={() => setExpandedId(expandedId === session.id ? null : session.id)}
                                >
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <h3 className="text-lg font-bold text-gray-900 dark:text-white">{session.quizTitle}</h3>
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(session.status)}`}>
                                                    {session.status}
                                                </span>
                                            </div>
                                            <p className="text-gray-600 dark:text-slate-400 text-sm mb-3">{session.topic}</p>

                                            {/* Timeline */}
                                            <div className="flex flex-wrap gap-6 text-sm">
                                                <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                                                    <Calendar size={16} className="text-indigo-600 dark:text-indigo-400" />
                                                    <span>
                                                        <strong>Started:</strong> {formatDate(session.createdAt)}
                                                    </span>
                                                </div>
                                                {session.submittedAt && (
                                                    <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                                                        <Clock size={16} className="text-emerald-600 dark:text-emerald-400" />
                                                        <span>
                                                            <strong>Submitted:</strong> {formatDate(session.submittedAt)}
                                                        </span>
                                                    </div>
                                                )}
                                                {session.reviewedAt && (
                                                    <div className="flex items-center gap-2 text-gray-600 dark:text-slate-400">
                                                        <CheckCircle size={16} className="text-purple-600 dark:text-purple-400" />
                                                        <span>
                                                            <strong>Reviewed:</strong> {formatDate(session.reviewedAt)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Score Cards */}
                                        <div className="flex gap-4 ml-6">
                                            {session.quizScore !== undefined && session.quizScore !== null && (
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                                                        {session.quizScore}%
                                                    </div>
                                                    <div className="text-xs text-gray-600 dark:text-slate-400">Quiz Score</div>
                                                </div>
                                            )}
                                            {session.finalScore !== undefined && session.finalScore !== null && (
                                                <div className="text-center">
                                                    <div className={`text-2xl font-bold ${getScoreColor(session.finalScore)}`}>
                                                        {session.finalScore}%
                                                    </div>
                                                    <div className="text-xs text-gray-600 dark:text-slate-400">Final Score</div>
                                                </div>
                                            )}
                                        </div>

                                        <ChevronRight
                                            size={24}
                                            className={`ml-4 text-gray-400 dark:text-slate-500 transition-transform ${
                                                expandedId === session.id ? 'rotate-90' : ''
                                            }`}
                                        />
                                    </div>
                                </div>

                                {/* Expanded Details */}
                                {expandedId === session.id && (
                                    <div className="border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/20 p-6 space-y-4">
                                        {/* Scores Grid */}
                                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                            <div className="bg-white dark:bg-slate-900/50 rounded-lg p-4">
                                                <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Quiz Score</div>
                                                <div className={`text-2xl font-bold ${getScoreColor(session.quizScore)}`}>
                                                    {session.quizScore !== undefined && session.quizScore !== null ? `${session.quizScore}%` : '—'}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                                                    {session.totalQuestions ? `${session.totalQuestions} questions` : ''}
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-900/50 rounded-lg p-4">
                                                <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Interview Score</div>
                                                <div className={`text-2xl font-bold ${getScoreColor(session.interviewScore)}`}>
                                                    {session.interviewScore !== undefined && session.interviewScore !== null ? `${session.interviewScore}%` : '—'}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                                                    {session.hasVideo ? 'Video submitted' : 'Pending'}
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-900/50 rounded-lg p-4">
                                                <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Final Score</div>
                                                <div className={`text-2xl font-bold ${getScoreColor(session.finalScore)}`}>
                                                    {session.finalScore !== undefined && session.finalScore !== null ? `${session.finalScore}%` : '—'}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                                                    {session.status === 'Reviewed' ? 'Reviewed' : 'Pending review'}
                                                </div>
                                            </div>
                                            <div className="bg-white dark:bg-slate-900/50 rounded-lg p-4">
                                                <div className="text-xs text-gray-600 dark:text-slate-400 mb-1">Tab Switches</div>
                                                <div className={`text-2xl font-bold ${session.tabSwitchCount > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                                                    {session.tabSwitchCount}
                                                </div>
                                                <div className="text-xs text-gray-500 dark:text-slate-500 mt-1">
                                                    {session.tabSwitchCount === 0 ? 'Ethical' : 'Violations'}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Suggestion */}
                                        {session.suggestion && (
                                            <div className="bg-white dark:bg-slate-900/50 rounded-lg p-4">
                                                <div className="flex items-start gap-3">
                                                    <Award className="w-5 h-5 text-purple-600 dark:text-purple-400 flex-shrink-0 mt-1" />
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900 dark:text-white mb-1">Feedback & Suggestions</h4>
                                                        <p className="text-gray-700 dark:text-slate-300 text-sm whitespace-pre-wrap">{session.suggestion}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Action Buttons */}
                                        <div className="flex gap-3 pt-2">
                                            <button
                                                onClick={() => navigate(`/applicant/mock/session/${session.id}`)}
                                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition-all"
                                            >
                                                <Eye size={16} />
                                                View Full Details
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default MockResults;
