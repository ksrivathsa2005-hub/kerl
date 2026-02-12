import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import {
    Users,
    CheckCircle,
    XCircle,
    ShieldCheck,
    RefreshCcw,
    Building2,
    Briefcase,
    UserCheck,
    ArrowUpRight,
    LayoutDashboard,
    UserPlus,
    Search,
    Bell,
    Moon,
    TrendingUp,
    Settings,
    HelpCircle,
    LogOut,
    Shield,
    BarChart3,
    FileText
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
    const [recruiters, setRecruiters] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('dashboard');

    const fetchData = async () => {
        setLoading(true);
        try {
            const [recResp, statsResp] = await Promise.all([
                adminService.getRecruiters(),
                adminService.getStats()
            ]);
            setRecruiters(recResp.data);
            setStats(statsResp.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleToggle = async (id: number) => {
        try {
            await adminService.toggleRecruiter(id);
            fetchData();
        } catch (err) {
            console.error('Failed to toggle status');
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        window.location.href = '/login';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-electric border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-medium italic">Initializing Interface...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen overflow-hidden bg-dark-navy">
            {/* Sidebar */}
            <aside className="w-64 bg-slate-900/50 border-r border-white/5 flex flex-col backdrop-blur-xl">
                <div className="p-6 flex items-center gap-3">
                    <div className="w-8 h-8 bg-indigo-electric rounded-xl flex items-center justify-center">
                        <Shield size={18} className="text-white" />
                    </div>
                    <span className="font-black text-xl tracking-tight text-white">AdminHub</span>
                </div>
                <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                    <a
                        href="#"
                        onClick={() => setActiveTab('dashboard')}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'dashboard'
                                ? 'bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <LayoutDashboard size={20} />
                        <span>Dashboard</span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('recruiters')}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl font-bold transition-all ${activeTab === 'recruiters'
                                ? 'bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'
                            }`}
                    >
                        <Building2 size={20} />
                        <span>Recruiters</span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('applicants')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <Users size={20} />
                        <span>Applicants</span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('jobs')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <Briefcase size={20} />
                        <span>Job Postings</span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('verifications')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <ShieldCheck size={20} />
                        <span>Verifications</span>
                        <span className="ml-auto bg-indigo-electric text-white text-[10px] px-2 py-0.5 rounded-full font-black">
                            {recruiters.filter(r => !r.isActive).length}
                        </span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('insights')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <BarChart3 size={20} />
                        <span>Insights</span>
                    </a>
                    <div className="pt-6 pb-2 px-3">
                        <p className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">System</p>
                    </div>
                    <a
                        href="#"
                        onClick={() => setActiveTab('settings')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <Settings size={20} />
                        <span>Settings</span>
                    </a>
                    <a
                        href="#"
                        onClick={() => setActiveTab('support')}
                        className="flex items-center gap-3 px-3 py-2.5 text-slate-400 hover:bg-white/5 hover:text-white rounded-xl font-bold transition-all"
                    >
                        <HelpCircle size={20} />
                        <span>Support</span>
                    </a>
                </nav>
                <div className="p-4 border-t border-white/5">
                    <div className="flex items-center gap-3 p-2 bg-white/5 rounded-xl">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-electric to-teal-vibrant flex items-center justify-center text-white font-black">
                            AC
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold truncate text-white">Alex Chen</p>
                            <p className="text-xs text-slate-400 truncate font-medium">System Admin</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="text-slate-400 hover:text-red-400 transition-colors"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-16 bg-slate-900/50 border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-xl">
                    <h1 className="text-xl font-black text-white uppercase tracking-wider">Admin Dashboard</h1>
                    <div className="flex items-center gap-6">
                        <div className="relative group">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-electric transition-colors" size={18} />
                            <input
                                className="pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl text-sm w-80 focus:ring-2 focus:ring-indigo-electric/50 transition-all outline-none text-white placeholder-slate-500 font-medium"
                                placeholder="Search recruiters, applicants..."
                                type="text"
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <button className="relative p-2 text-slate-400 hover:bg-white/5 rounded-xl transition-all">
                                <Bell size={20} />
                                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-dark-navy"></span>
                            </button>
                            <button className="p-2 text-slate-400 hover:bg-white/5 rounded-xl transition-all">
                                <Moon size={20} />
                            </button>
                        </div>
                    </div>
                </header>

                {/* Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-8 space-y-8">
                    {/* KPI Grid */}
                    <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Total Recruiters */}
                        <div className="glass-card p-6 rounded-2xl border-white/5 hover:bg-white/[0.04] transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-indigo-electric/10 rounded-xl flex items-center justify-center border border-indigo-electric/20">
                                    <Building2 size={24} className="text-indigo-electric" />
                                </div>
                                <span className="text-teal-vibrant bg-teal-vibrant/10 px-3 py-1 rounded-lg text-xs font-black border border-teal-vibrant/20 uppercase tracking-wider">+12.5%</span>
                            </div>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Total Recruiters</p>
                            <h3 className="text-3xl font-black mt-1 text-white">{stats?.totalRecruiters || 0}</h3>
                            <p className="text-xs text-slate-400 mt-4 flex items-center gap-1 font-medium">
                                <TrendingUp size={14} className="text-teal-vibrant" />
                                Increased by {recruiters.filter(r => r.isActive).length} this week
                            </p>
                        </div>
                        {/* Total Applicants */}
                        <div className="glass-card p-6 rounded-2xl border-white/5 hover:bg-white/[0.04] transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-purple-500/10 rounded-xl flex items-center justify-center border border-purple-500/20">
                                    <Users size={24} className="text-purple-400" />
                                </div>
                                <span className="text-teal-vibrant bg-teal-vibrant/10 px-3 py-1 rounded-lg text-xs font-black border border-teal-vibrant/20 uppercase tracking-wider">+8.2%</span>
                            </div>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Total Applicants</p>
                            <h3 className="text-3xl font-black mt-1 text-white">{stats?.totalApplicants || 0}</h3>
                            <p className="text-xs text-slate-400 mt-4 flex items-center gap-1 font-medium">
                                <TrendingUp size={14} className="text-teal-vibrant" />
                                Strong growth in tech sector
                            </p>
                        </div>
                        {/* Total Job Postings */}
                        <div className="glass-card p-6 rounded-2xl border-white/5 hover:bg-white/[0.04] transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/20">
                                    <Briefcase size={24} className="text-amber-400" />
                                </div>
                                <span className="text-amber-400 bg-amber-500/10 px-3 py-1 rounded-lg text-xs font-black border border-amber-500/20 uppercase tracking-wider">Stable</span>
                            </div>
                            <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">Job Postings</p>
                            <h3 className="text-3xl font-black mt-1 text-white">{stats?.totalJobs || 0}</h3>
                            <p className="text-xs text-slate-400 mt-4 flex items-center gap-1 font-medium">
                                <FileText size={14} className="text-amber-400" />
                                {Math.floor((stats?.totalJobs || 0) * 0.04)} postings expiring soon
                            </p>
                        </div>
                    </section>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Pending Verifications Table */}
                        <section className="lg:col-span-2 glass-card rounded-2xl border-white/5 overflow-hidden flex flex-col">
                            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
                                <h2 className="text-lg font-black text-white uppercase tracking-wider">Pending Verifications</h2>
                                <button className="text-sm font-bold text-indigo-electric hover:underline uppercase tracking-wider">View All</button>
                            </div>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead className="bg-white/[0.02]">
                                        <tr>
                                            <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Recruiter</th>
                                            <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Company</th>
                                            <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Date Joined</th>
                                            <th className="px-6 py-3 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {recruiters.filter(r => !r.isActive).map((r) => (
                                            <tr key={r.id} className="hover:bg-white/[0.02] transition-colors group">
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-electric to-purple-500 flex items-center justify-center text-xs font-black text-white">
                                                            {r.companyName[0].toUpperCase()}
                                                        </div>
                                                        <div className="min-w-0">
                                                            <p className="text-sm font-bold truncate text-white group-hover:text-indigo-electric transition-colors">{r.companyName}</p>
                                                            <p className="text-xs text-slate-500 truncate font-medium">{r.officialEmail}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-bold text-slate-300">{r.companyName}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-slate-400 font-medium">Recently</span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => handleToggle(r.id)}
                                                            className="px-3 py-1.5 bg-indigo-electric text-white text-xs font-black rounded-lg hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 uppercase tracking-wider"
                                                        >
                                                            Approve
                                                        </button>
                                                        <button className="px-3 py-1.5 glass-card border-white/10 text-slate-300 text-xs font-black rounded-lg hover:bg-white/5 transition-all uppercase tracking-wider">
                                                            Reject
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {recruiters.filter(r => !r.isActive).length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center text-slate-500 font-medium italic">
                                                    No pending verifications at this time.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Latest Activity Log */}
                        <section className="glass-card rounded-2xl border-white/5 flex flex-col">
                            <div className="px-6 py-4 border-b border-white/5">
                                <h2 className="text-lg font-black text-white uppercase tracking-wider">Latest Activity</h2>
                            </div>
                            <div className="p-6 flex-1 space-y-6">
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-0.5 bg-white/5"></div>
                                    <div className="relative z-10 w-8 h-8 rounded-full bg-teal-vibrant/10 flex items-center justify-center border border-teal-vibrant/20">
                                        <UserPlus size={14} className="text-teal-vibrant" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-300"><span className="text-white font-bold">New Job Posted:</span> Senior UI Designer</p>
                                        <p className="text-xs text-slate-500 mt-0.5 font-medium">by TechCorp Inc. • 2 mins ago</p>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-0.5 bg-white/5"></div>
                                    <div className="relative z-10 w-8 h-8 rounded-full bg-indigo-electric/10 flex items-center justify-center border border-indigo-electric/20">
                                        <UserPlus size={14} className="text-indigo-electric" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-300"><span className="text-white font-bold">New Applicant:</span> Maria Rodriguez</p>
                                        <p className="text-xs text-slate-500 mt-0.5 font-medium">Joined the platform • 15 mins ago</p>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="absolute left-[15px] top-8 bottom-[-24px] w-0.5 bg-white/5"></div>
                                    <div className="relative z-10 w-8 h-8 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                        <ShieldCheck size={14} className="text-amber-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-300"><span className="text-white font-bold">Account Verified:</span> CloudScale</p>
                                        <p className="text-xs text-slate-500 mt-0.5 font-medium">Approved by Admin • 45 mins ago</p>
                                    </div>
                                </div>
                                {/* Activity Item */}
                                <div className="flex gap-4 relative">
                                    <div className="relative z-10 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                                        <RefreshCcw size={14} className="text-slate-400" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-slate-300"><span className="text-white font-bold">System Maintenance:</span> Routine scan</p>
                                        <p className="text-xs text-slate-500 mt-0.5 font-medium">Completed successfully • 2 hours ago</p>
                                    </div>
                                </div>
                                <button className="w-full py-2.5 text-xs font-black text-slate-400 glass-card border-white/10 rounded-xl hover:bg-white/5 transition-all uppercase tracking-[0.2em]">
                                    Load More
                                </button>
                            </div>
                        </section>
                    </div>

                    {/* Platform Health Banner */}
                    <div className="glass-card rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 border-teal-vibrant/20">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-teal-vibrant/10 text-teal-vibrant rounded-xl border border-teal-vibrant/20">
                                <Shield size={24} />
                            </div>
                            <div>
                                <h4 className="font-black text-white uppercase tracking-wider">Platform Health: Excellent</h4>
                                <p className="text-sm text-slate-400 font-medium">All systems are operational. No critical security threats detected in the last 24 hours.</p>
                            </div>
                        </div>
                        <button className="px-6 py-3 bg-indigo-electric text-white font-black rounded-xl hover:shadow-lg hover:shadow-indigo-electric/30 transition-all whitespace-nowrap uppercase tracking-wider text-sm">
                            Generate System Report
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AdminDashboard;
