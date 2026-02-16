import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService, recruiterService } from '../../services/api';
import notify from '../../utils/notify';
import {
    Plus,
    Edit,
    Trash2,
    Briefcase,
    Users,
    Send,
    X,
    MapPin,
    Clock,
    ChevronRight,
    Star,
    Layers,
    Activity,
    Calendar,
    FileText,
    UserPlus,
    CheckCircle,
    Mail,
    TrendingUp
} from 'lucide-react';

const RecruiterDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState<any[]>([]);
    const [dashStats, setDashStats] = useState<any>(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        location: '',
        yearsOfExperienceRequired: 0,
        description: '',
        mandatorySkills: ''
    });
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const username = localStorage.getItem('username') || 'Recruiter';

    const fetchData = async () => {
        setLoading(true);
        try {
            const [jobsRes, statsRes] = await Promise.all([
                jobService.getMyJobs(),
                recruiterService.getDashboardStats(),
            ]);
            setJobs(jobsRes.data);
            setDashStats(statsRes.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const resetForm = () => {
        setFormData({
            title: '',
            location: '',
            yearsOfExperienceRequired: 0,
            description: '',
            mandatorySkills: ''
        });
        setIsEditing(false);
        setEditingId(null);
    };

    const handleEdit = (job: any) => {
        setFormData({
            title: job.title,
            location: job.location,
            yearsOfExperienceRequired: job.yearsOfExperienceRequired,
            description: job.description,
            mandatorySkills: job.mandatorySkills
        });
        setIsEditing(true);
        setEditingId(job.id);
        setShowForm(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (isEditing && editingId) {
                await jobService.editJob(editingId, formData);
            } else {
                await jobService.postJob(formData);
            }
            setShowForm(false);
            resetForm();
            fetchData();
            notify.success(isEditing ? 'Job updated successfully' : 'Job posted successfully');
        } catch (err) {
            notify.error('Operation failed');
        }
    };

    const handleDelete = async (id: number) => {
        try {
            await jobService.deleteJob(id);
            notify.success('Job deleted successfully');
            fetchData();
        } catch (err) {
            notify.error('Delete failed');
        }
    };

    if (loading && jobs.length === 0) {
        return (
            <div className="min-h-screen bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-teal-vibrant border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-medium italic">Synchronizing Fleet...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
            {/* Main Content */}
            <main className="max-w-7xl mx-auto p-6 md:p-8">
                {/* Header */}
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard Overview</h1>
                        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm">Welcome back, {username}. Here's what's happening today.</p>
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowForm(true); }}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-medium flex items-center gap-2 transition-all text-sm"
                    >
                        <Plus size={18} />
                        Post a New Job
                    </button>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
                                <Layers size={20} className="text-indigo-600 dark:text-indigo-400" />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Active Jobs</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{dashStats?.activeJobs ?? jobs.length}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
                                <FileText size={20} className="text-purple-600 dark:text-purple-400" />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Applications</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{dashStats?.totalApplications ?? 0}</p>
                    </div>
                    <div className="bg-white dark:bg-slate-900 p-5 rounded-xl border border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
                                <Calendar size={20} className="text-amber-600 dark:text-amber-400" />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Scheduled Interviews</p>
                        <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{dashStats?.scheduledInterviews ?? 0}</p>
                    </div>
                </div>

                {/* Jobs Table */}
                <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Jobs Posted</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead className="bg-slate-50 dark:bg-slate-800/50">
                                <tr>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Role</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">Applicants</th>
                                    <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                                </tr>
                            </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {jobs.map((job) => (
                                                <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                                                    <td className="px-6 py-4">
                                                        <div className="font-medium text-slate-900 dark:text-white">{job.title}</div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Exp: {job.yearsOfExperienceRequired}+ yrs</div>
                                                    </td>
                                                    <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{job.location}</td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="text-sm font-medium text-slate-900 dark:text-white">{job.applicationCount ?? '—'}</div>
                                                        <button
                                                            onClick={() => navigate(`/recruiter/job-applicants/${job.id}`)}
                                                            className="text-xs text-indigo-600 dark:text-indigo-400 font-medium hover:underline"
                                                        >
                                                            View All
                                                        </button>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() => handleEdit(job)}
                                                                className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-all"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(job.id)}
                                                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                        ))}
                                        {jobs.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center">
                                                    <div className="flex flex-col items-center gap-3">
                                                        <Briefcase size={32} className="text-slate-300 dark:text-slate-600" />
                                                        <p className="text-slate-500 dark:text-slate-400 text-sm">No active listings yet.</p>
                                                        <button
                                                            onClick={() => setShowForm(true)}
                                                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium"
                                                        >
                                                            Post First Job
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
            </main>

            {/* Job Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowForm(false)}></div>
                    <div className="bg-white dark:bg-slate-900 w-full max-w-2xl p-8 relative z-10 border border-slate-200 dark:border-slate-700 shadow-xl max-h-[90vh] overflow-y-auto rounded-2xl">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white">{isEditing ? 'Edit Job' : 'Post New Job'}</h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Fill in the job details below.</p>
                            </div>
                            <button onClick={() => setShowForm(false)} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-lg transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Position Title</label>
                                    <input
                                        required
                                        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="e.g. Senior Engineer"
                                        value={formData.title}
                                        onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Location</label>
                                    <input
                                        required
                                        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="e.g. Remote / Bangalore"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Experience Required (Years)</label>
                                    <input
                                        type="number"
                                        required
                                        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                        value={formData.yearsOfExperienceRequired}
                                        onChange={(e) => setFormData({ ...formData, yearsOfExperienceRequired: Number(e.target.value) })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Required Skills</label>
                                    <input
                                        required
                                        className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                                        placeholder="React, Node.js, AWS"
                                        value={formData.mandatorySkills}
                                        onChange={(e) => setFormData({ ...formData, mandatorySkills: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Description</label>
                                <textarea
                                    required
                                    rows={5}
                                    className="w-full px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                                    placeholder="Describe the role, responsibilities..."
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                ></textarea>
                            </div>

                            <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-medium flex items-center justify-center gap-2 transition-colors">
                                <Send size={18} />
                                {isEditing ? 'Update Job' : 'Post Job'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecruiterDashboard;
