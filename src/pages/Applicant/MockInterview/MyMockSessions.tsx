import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { mockService } from '../../../services/api';
import { notify } from '../../../utils/notify';
import {
    Clock,
    CheckCircle,
    AlertTriangle,
    ArrowRight,
    Award,
    Video,
    BarChart3,
    BookOpen,
    Eye,
    Plus
} from 'lucide-react';

const MyMockSessions: React.FC = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSessions();
    }, []);

    const fetchSessions = async () => {
        try {
            const res = await mockService.getMySessions();
            setSessions(res.data);
        } catch {
            notify.error('Failed to load sessions');
        } finally {
            setLoading(false);
        }
    };

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'Reviewed': return 'bg-emerald-500/20 text-emerald-400';
            case 'Completed': return 'bg-blue-500/20 text-blue-400';
            case 'QuizCompleted': return 'bg-purple-500/20 text-purple-400';
            case 'InProgress': return 'bg-amber-500/20 text-amber-400';
            default: return 'bg-slate-500/20 text-gray-500 dark:text-slate-400';
        }
    };

    const getScoreColor = (score: number | null) => {
        if (score == null) return 'text-gray-300 dark:text-slate-600';
        if (score >= 70) return 'text-emerald-400';
        if (score >= 50) return 'text-amber-400';
        return 'text-red-400';
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-slate-950">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-500" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-white py-8 px-4">
            <div className="max-w-5xl mx-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">My Mock Sessions</h1>
                        <p className="text-gray-500 dark:text-slate-400 mt-1">{sessions.length} session{sessions.length !== 1 ? 's' : ''}</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/applicant/mock/results')}
                            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-semibold px-4 py-2 rounded-xl transition-all"
                        >
                            <BarChart3 className="w-4 h-4" />
                            View Results
                        </button>
                        <button
                            onClick={() => navigate('/applicant/mock')}
                            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-4 py-2 rounded-xl transition-all"
                        >
                            <Plus className="w-4 h-4" />
                            New Session
                        </button>
                    </div>
                </div>

                {sessions.length === 0 ? (
                    <div className="text-center py-16 bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl">
                        <BookOpen className="w-12 h-12 text-gray-300 dark:text-slate-600 mx-auto mb-4" />
                        <h3 className="text-lg font-semibold text-gray-500 dark:text-slate-400">No mock sessions yet</h3>
                        <p className="text-gray-500 dark:text-slate-500 mt-2 mb-4">Start your first mock interview to get personalized feedback.</p>
                        <button
                            onClick={() => navigate('/applicant/mock')}
                            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-5 py-2.5 rounded-xl transition-all"
                        >
                            Start Mock Interview <ArrowRight className="w-4 h-4" />
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {sessions.map((s: any) => (
                            <div
                                key={s.id}
                                className="bg-white dark:bg-slate-900/50 border border-gray-200 dark:border-slate-800 rounded-2xl p-5 hover:border-gray-300 dark:hover:border-slate-700 transition-all cursor-pointer"
                                onClick={() => navigate(`/applicant/mock/session/${s.id}`)}
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h3 className="font-semibold text-lg">{s.quizTitle}</h3>
                                        <p className="text-sm text-gray-500 dark:text-slate-400">{s.topic} • {new Date(s.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusStyle(s.status)}`}>
                                        {s.status}
                                    </span>
                                </div>

                                <div className="flex items-center gap-6 text-sm">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 className="w-4 h-4 text-indigo-400" />
                                        <span className="text-gray-500 dark:text-slate-400">Quiz:</span>
                                        <span className={`font-bold ${getScoreColor(s.quizScore)}`}>
                                            {s.quizScore != null ? `${s.quizScore}%` : '—'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Video className="w-4 h-4 text-purple-400" />
                                        <span className="text-gray-500 dark:text-slate-400">Interview:</span>
                                        <span className={`font-bold ${getScoreColor(s.interviewScore)}`}>
                                            {s.interviewScore != null ? `${s.interviewScore}%` : '—'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Award className="w-4 h-4 text-amber-400" />
                                        <span className="text-gray-500 dark:text-slate-400">Final:</span>
                                        <span className={`font-bold ${getScoreColor(s.finalScore)}`}>
                                            {s.finalScore != null ? `${s.finalScore}%` : '—'}
                                        </span>
                                    </div>
                                    {s.tabSwitchCount > 0 && (
                                        <div className="flex items-center gap-1 text-amber-400">
                                            <AlertTriangle className="w-4 h-4" />
                                            <span>{s.tabSwitchCount} tab switch{s.tabSwitchCount > 1 ? 'es' : ''}</span>
                                        </div>
                                    )}
                                    {s.hasVideo && (
                                        <div className="flex items-center gap-1 text-emerald-400">
                                            <Video className="w-3.5 h-3.5" />
                                            <span>Video</span>
                                        </div>
                                    )}
                                </div>

                                {s.suggestion && s.status === 'Reviewed' && (
                                    <div className="mt-3 text-xs text-gray-500 dark:text-slate-500 line-clamp-2 italic">
                                        {s.suggestion.split('\n')[0]}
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

export default MyMockSessions;