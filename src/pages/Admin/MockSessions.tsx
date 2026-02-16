import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminMockService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    Clock,
    CheckCircle,
    AlertTriangle,
    Eye,
    Video,
    BarChart3,
    Award,
    Search,
    Filter,
    Users
} from 'lucide-react';

const MockSessions: React.FC = () => {
    const navigate = useNavigate();
    const [sessions, setSessions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchSessions();
    }, [statusFilter]);

    const fetchSessions = async () => {
        try {
            const res = await adminMockService.getSessions(statusFilter || undefined);
            setSessions(res.data);
        } catch {
            notify.error('Failed to load mock sessions');
        } finally {
            setLoading(false);
        }
    };

    const filteredSessions = sessions.filter(s =>
        s.applicantName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.topic?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.applicantEmail?.toLowerCase().includes(searchTerm.toLowerCase())
    );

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

    const stats = {
        total: sessions.length,
        pending: sessions.filter(s => s.status === 'Completed').length,
        reviewed: sessions.filter(s => s.status === 'Reviewed').length,
        avgScore: sessions.filter(s => s.finalScore).length > 0
            ? Math.round(sessions.filter(s => s.finalScore).reduce((a: number, b: any) => a + b.finalScore, 0) / sessions.filter(s => s.finalScore).length)
            : 0
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-16">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Mock Interview Sessions</h1>
                <p className="text-gray-500 dark:text-slate-400 mt-1">Review applicant mock interviews and provide feedback</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl p-4">
                    <Users className="w-5 h-5 text-indigo-400 mb-2" />
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Total Sessions</div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl p-4">
                    <Clock className="w-5 h-5 text-amber-400 mb-2" />
                    <div className="text-2xl font-bold text-amber-400">{stats.pending}</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Pending Review</div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl p-4">
                    <CheckCircle className="w-5 h-5 text-emerald-400 mb-2" />
                    <div className="text-2xl font-bold text-emerald-400">{stats.reviewed}</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Reviewed</div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl p-4">
                    <Award className="w-5 h-5 text-purple-400 mb-2" />
                    <div className="text-2xl font-bold text-purple-400">{stats.avgScore}%</div>
                    <div className="text-xs text-gray-500 dark:text-slate-400">Avg Final Score</div>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 dark:text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search by name, email, or topic..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                    />
                </div>
                <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    className="px-4 py-2.5 bg-white dark:bg-slate-800/50 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
                >
                    <option value="">All Status</option>
                    <option value="Completed">Pending Review</option>
                    <option value="Reviewed">Reviewed</option>
                    <option value="InProgress">In Progress</option>
                </select>
            </div>

            {/* Sessions Table */}
            {filteredSessions.length === 0 ? (
                <div className="text-center py-12 text-gray-500 dark:text-slate-500">
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
                    <p>No sessions found</p>
                </div>
            ) : (
                <div className="bg-white dark:bg-slate-800/30 border border-gray-200 dark:border-slate-700 rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-slate-700 text-left">
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium">Applicant</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium">Topic</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium text-center">Quiz</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium text-center">Interview</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium text-center">Final</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium text-center">Tabs</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium">Status</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium">Date</th>
                                    <th className="px-4 py-3 text-gray-500 dark:text-slate-400 font-medium"></th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700/50">
                                {filteredSessions.map((s: any) => (
                                    <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-gray-900 dark:text-white">{s.applicantName}</div>
                                            <div className="text-xs text-gray-500 dark:text-slate-500">{s.applicantEmail}</div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-700 dark:text-slate-300">{s.topic}</td>
                                        <td className={`px-4 py-3 text-center font-bold ${getScoreColor(s.quizScore)}`}>
                                            {s.quizScore != null ? `${s.quizScore}%` : '—'}
                                        </td>
                                        <td className={`px-4 py-3 text-center font-bold ${getScoreColor(s.interviewScore)}`}>
                                            {s.interviewScore != null ? `${s.interviewScore}%` : '—'}
                                        </td>
                                        <td className={`px-4 py-3 text-center font-bold ${getScoreColor(s.finalScore)}`}>
                                            {s.finalScore != null ? `${s.finalScore}%` : '—'}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {s.tabSwitchCount > 0 ? (
                                                <span className="text-amber-400 font-medium">{s.tabSwitchCount}</span>
                                            ) : (
                                                <span className="text-gray-300 dark:text-slate-600">0</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(s.status)}`}>
                                                {s.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500 dark:text-slate-400 text-xs">
                                            {new Date(s.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => navigate(`/admin/mock-sessions/${s.id}`)}
                                                className="text-indigo-400 hover:text-indigo-300 transition-colors"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MockSessions;