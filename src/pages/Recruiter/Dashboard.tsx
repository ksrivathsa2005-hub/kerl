import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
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
    MessageSquare,
    Settings,
    LayoutDashboard,
    FileText,
    UserPlus,
    CheckCircle,
    Mail,
    TrendingUp
} from 'lucide-react';

const RecruiterDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState<any[]>([]);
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

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const response = await jobService.getMyJobs();
            setJobs(response.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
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
            fetchJobs();
        } catch (err) {
            alert('Operation failed');
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('This action cannot be undone. Remove this listing?')) return;
        try {
            await jobService.deleteJob(id);
            fetchJobs();
        } catch (err) {
            alert('Delete failed');
        }
    };

    const getStatusBadge = (index: number) => {
        const statuses = ['Active', 'Active', 'Draft', 'Closed'];
        const status = statuses[index % statuses.length];
        const colors = {
            Active: 'bg-teal-vibrant/10 text-teal-vibrant border-teal-vibrant/20',
            Draft: 'bg-slate-500/10 text-slate-400 border-slate-500/20',
            Closed: 'bg-red-500/10 text-red-400 border-red-500/20'
        };
        return { status, className: colors[status as keyof typeof colors] };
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
        <div className="flex min-h-screen bg-dark-navy">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900/50 border-r border-white/5 flex flex-col fixed h-full backdrop-blur-xl">
                <div className="p-6">
                    <div className="flex items-center gap-2 text-indigo-electric font-bold text-2xl tracking-tight">
                        <Briefcase size={28} />
                        <span>JobHub</span>
                    </div>
                </div>
                <nav className="flex-1 px-4 space-y-1">
                    <a className="flex items-center gap-3 px-4 py-3 bg-indigo-electric text-white rounded-xl transition-all shadow-lg shadow-indigo-electric/20" href="#">
                        <LayoutDashboard size={20} />
                        <span className="font-bold">Dashboard</span>
                    </a>
                    <a className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all" href="#">
                        <FileText size={20} />
                        <span className="font-medium">My Jobs</span>
                    </a>
                    <a className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all" href="#">
                        <Users size={20} />
                        <span className="font-medium">Candidates</span>
                    </a>
                    <a className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all" href="#">
                        <MessageSquare size={20} />
                        <span className="font-medium">Messages</span>
                    </a>
                    <a className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all" href="#">
                        <Calendar size={20} />
                        <span className="font-medium">Schedule</span>
                    </a>
                </nav>
                <div className="p-4 mt-auto border-t border-white/5">
                    <a className="flex items-center gap-3 px-4 py-3 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl transition-all" href="#">
                        <Settings size={20} />
                        <span className="font-medium">Settings</span>
                    </a>
                    <div className="flex items-center gap-3 mt-4 px-4 py-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-electric to-teal-vibrant flex items-center justify-center text-white font-bold">
                            AR
                        </div>
                        <div>
                            <p className="text-sm font-bold text-white">Alex Rivera</p>
                            <p className="text-xs text-slate-500 font-medium">Talent Manager</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="ml-64 flex-1 p-8">
                {/* Header */}
                <header className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-black text-white tracking-tight">Dashboard Overview</h1>
                        <p className="text-slate-400 mt-1 font-medium">Welcome back, Alex. Here's what's happening today.</p>
                    </div>
                    <button
                        onClick={() => { resetForm(); setShowForm(true); }}
                        className="bg-indigo-electric hover:bg-indigo-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-all shadow-lg shadow-indigo-electric/30 active:scale-95"
                    >
                        <Plus size={20} />
                        Post a New Job
                    </button>
                </header>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div className="glass-card p-6 rounded-2xl border-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-indigo-electric/10 rounded-xl text-indigo-electric border border-indigo-electric/20">
                                <Layers size={24} />
                            </div>
                            <span className="text-teal-vibrant text-xs font-black bg-teal-vibrant/10 px-3 py-1 rounded-lg border border-teal-vibrant/20 uppercase tracking-wider">+2 this week</span>
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Active Jobs</p>
                        <h2 className="text-3xl font-black mt-1 text-white">{jobs.length}</h2>
                    </div>
                    <div className="glass-card p-6 rounded-2xl border-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20">
                                <FileText size={24} />
                            </div>
                            <span className="text-teal-vibrant text-xs font-black bg-teal-vibrant/10 px-3 py-1 rounded-lg border border-teal-vibrant/20 uppercase tracking-wider">+45 today</span>
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Total Applications</p>
                        <h2 className="text-3xl font-black mt-1 text-white">458</h2>
                    </div>
                    <div className="glass-card p-6 rounded-2xl border-white/5">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
                                <Calendar size={24} />
                            </div>
                            <span className="text-slate-400 text-xs font-black px-3 py-1 uppercase tracking-wider">Steady</span>
                        </div>
                        <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Scheduled Interviews</p>
                        <h2 className="text-3xl font-black mt-1 text-white">24</h2>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Jobs Table Section */}
                    <div className="lg:col-span-2">
                        <div className="glass-card rounded-2xl border-white/5 overflow-hidden">
                            <div className="p-6 border-b border-white/5 flex justify-between items-center">
                                <h3 className="text-lg font-black text-white uppercase tracking-wider">Jobs Posted</h3>
                                <a className="text-indigo-electric text-sm font-bold hover:underline uppercase tracking-wider" href="#">View All</a>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/[0.02]">
                                        <tr>
                                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Job Role</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Status</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-center">Applicants</th>
                                            <th className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {jobs.map((job, index) => {
                                            const { status, className } = getStatusBadge(index);
                                            return (
                                                <tr key={job.id} className="hover:bg-white/[0.02] transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <div className="font-bold text-white group-hover:text-indigo-electric transition-colors">{job.title}</div>
                                                        <div className="text-xs text-slate-500 mt-1 font-medium">Posted {index + 2} days ago • Full-time</div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 text-[10px] font-black rounded-lg border uppercase tracking-wider ${className}`}>
                                                            {status}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <div className="text-sm font-bold text-white">{Math.floor(Math.random() * 100) + 20}</div>
                                                        <button
                                                            onClick={() => navigate(`/recruiter/job-applicants/${job.id}`)}
                                                            className="text-xs text-indigo-electric font-bold hover:underline uppercase tracking-wider"
                                                        >
                                                            View All
                                                        </button>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <div className="flex justify-end gap-2">
                                                            <button
                                                                onClick={() => handleEdit(job)}
                                                                className="p-2 text-slate-400 hover:text-indigo-electric hover:bg-indigo-electric/10 rounded-lg transition-all"
                                                            >
                                                                <Edit size={18} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDelete(job.id)}
                                                                className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        {jobs.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-16 text-center">
                                                    <div className="flex flex-col items-center gap-4">
                                                        <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-slate-600">
                                                            <Briefcase size={32} />
                                                        </div>
                                                        <p className="text-slate-500 font-medium italic">No active listings. Deploy your first role to begin.</p>
                                                        <button
                                                            onClick={() => setShowForm(true)}
                                                            className="btn-primary px-6 py-3 rounded-xl font-bold"
                                                        >
                                                            Deploy First Role
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* Recent Activity Feed */}
                    <div className="lg:col-span-1">
                        <div className="glass-card rounded-2xl border-white/5 flex flex-col h-full">
                            <div className="p-6 border-b border-white/5">
                                <h3 className="text-lg font-black text-white uppercase tracking-wider">Recent Activity</h3>
                            </div>
                            <div className="p-6 flex-1 space-y-6 overflow-y-auto">
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-px bg-white/5"></div>
                                    <div className="w-8 h-8 rounded-full bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 flex items-center justify-center shrink-0 z-10">
                                        <UserPlus size={14} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-300 font-medium">
                                            <span className="font-bold text-white">John Doe</span> applied for <span className="text-indigo-electric font-bold">Senior UI Designer</span>
                                        </p>
                                        <span className="text-xs text-slate-500 block mt-1 font-medium">2 minutes ago</span>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-px bg-white/5"></div>
                                    <div className="w-8 h-8 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0 z-10">
                                        <Clock size={14} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-300 font-medium">
                                            Interview scheduled with <span className="font-bold text-white">Sarah Smith</span>
                                        </p>
                                        <span className="text-xs text-slate-500 block mt-1 font-medium">1 hour ago</span>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-px bg-white/5"></div>
                                    <div className="w-8 h-8 rounded-full bg-teal-vibrant/10 text-teal-vibrant border border-teal-vibrant/20 flex items-center justify-center shrink-0 z-10">
                                        <CheckCircle size={14} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-300 font-medium">
                                            <span className="font-bold text-white">Mark Wilson</span> moved to <span className="text-teal-vibrant font-bold">Hired</span>
                                        </p>
                                        <span className="text-xs text-slate-500 block mt-1 font-medium">3 hours ago</span>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4">
                                    <div className="w-8 h-8 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0 z-10">
                                        <Mail size={14} />
                                    </div>
                                    <div>
                                        <p className="text-sm text-slate-300 font-medium">
                                            Sent feedback to <span className="font-bold text-white">Emma Thompson</span>
                                        </p>
                                        <span className="text-xs text-slate-500 block mt-1 font-medium">Yesterday at 4:30 PM</span>
                                    </div>
                                </div>
                            </div>
                            <div className="p-4 border-t border-white/5">
                                <button className="w-full text-center text-sm font-bold text-indigo-electric hover:text-indigo-400 transition-colors py-2 uppercase tracking-wider">
                                    See Full Activity Log
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Job Form Modal */}
            {showForm && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-xl" onClick={() => setShowForm(false)}></div>
                    <div className="glass-card w-full max-w-2xl p-8 md:p-10 relative z-10 border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5)] max-h-[90vh] overflow-y-auto rounded-3xl">
                        <div className="flex justify-between items-center mb-10">
                            <div>
                                <h2 className="text-3xl font-black text-white mb-1">{isEditing ? 'Reconfigure listing' : 'Initiate hiring'}</h2>
                                <p className="text-slate-400 text-sm font-medium">Define the parameters for your next key hire.</p>
                            </div>
                            <button onClick={() => setShowForm(false)} className="p-2 text-slate-400 hover:text-white bg-white/5 rounded-xl transition-colors">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-8">
                            <div className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Position Title</label>
                                        <input
                                            required
                                            className="input-field w-full"
                                            placeholder="e.g. Lead Systems Engineer"
                                            value={formData.title}
                                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Deployment Location</label>
                                        <input
                                            required
                                            className="input-field w-full"
                                            placeholder="e.g. Remote / Singapore Hub"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Experience Threshold (Years)</label>
                                        <input
                                            type="number"
                                            required
                                            className="input-field w-full"
                                            value={formData.yearsOfExperienceRequired}
                                            onChange={(e) => setFormData({ ...formData, yearsOfExperienceRequired: Number(e.target.value) })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Core Tech Stack</label>
                                        <input
                                            required
                                            className="input-field w-full"
                                            placeholder="React, Rust, AWS"
                                            value={formData.mandatorySkills}
                                            onChange={(e) => setFormData({ ...formData, mandatorySkills: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="block text-xs font-black text-slate-400 uppercase tracking-[0.2em] pl-1">Strategic Objective (Description)</label>
                                    <textarea
                                        required
                                        rows={5}
                                        className="input-field resize-none py-4 w-full"
                                        placeholder="Outline the responsibilities and technological impact of this role..."
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    ></textarea>
                                </div>
                            </div>

                            <button type="submit" className="btn-primary w-full py-5 rounded-2xl flex items-center justify-center gap-3 shadow-[0_0_30px_rgba(99,102,241,0.3)]">
                                <Send size={20} />
                                <span className="text-lg font-bold">{isEditing ? 'Commit Adjustments' : 'Broadcast to Network'}</span>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default RecruiterDashboard;
