import React, { useState, useEffect } from 'react';
import { jobService } from '../../services/api';
import {
    User,
    MapPin,
    Briefcase,
    GraduationCap,
    Star,
    CheckCircle,
    Calendar,
    Video,
    ChevronRight,
    MoreVertical,
    Zap,
    Layout
} from 'lucide-react';

const ApplicantDashboard: React.FC = () => {
    const [applications, setApplications] = useState<any[]>([]);
    const [profile, setProfile] = useState<any>(null);
    const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [appsResp, profileResp, recResp] = await Promise.all([
                    jobService.getMyApplications(),
                    jobService.getProfile(),
                    jobService.getRecommendedJobs()
                ]);
                setApplications(appsResp.data);
                setProfile(profileResp.data);
                setRecommendedJobs(recResp.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'applied': return 'bg-indigo-electric/10 text-indigo-electric border-indigo-electric/20';
            case 'shortlisted': return 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20';
            case 'rejected': return 'bg-red-500/10 text-red-500 border-red-500/20';
            case 'interview': return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
            default: return 'bg-white/5 text-slate-400 border-white/10';
        }
    };

    if (loading) {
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
        <div className="min-h-screen bg-dark-navy pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Column: Profile Snapshot */}
                    <aside className="w-full lg:w-1/4 space-y-6">
                        {/* Profile Card */}
                        <div className="glass-card overflow-hidden group border-white/5">
                            <div className="h-24 bg-gradient-to-r from-indigo-electric/20 to-teal-vibrant/20 relative">
                                <div className="absolute -bottom-12 left-6">
                                    <div className="w-24 h-24 rounded-2xl border-4 border-dark-navy shadow-2xl bg-slate-800 flex items-center justify-center overflow-hidden">
                                        <div className="w-full h-full bg-gradient-to-br from-indigo-electric to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                                            {profile?.fullName?.[0] || 'A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-16 px-6 pb-6">
                                <h2 className="text-2xl font-bold text-white mb-1 group-hover:text-indigo-electric transition-colors">{profile?.fullName || 'Alex Henderson'}</h2>
                                <p className="text-slate-400 text-sm font-medium mb-6">{profile?.currentJobTitle || 'Systems Architect'}</p>

                                <div className="space-y-4 py-6 border-y border-white/5">
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-electric/10 flex items-center justify-center text-indigo-electric">
                                            <MapPin size={16} />
                                        </div>
                                        {profile?.address || 'Autonomous Zone, SF'}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-slate-300">
                                        <div className="w-8 h-8 rounded-lg bg-teal-vibrant/10 flex items-center justify-center text-teal-vibrant">
                                            <Briefcase size={16} />
                                        </div>
                                        {profile?.yearsOfExperience || '8+'} Experience Vectors
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Core Competencies</p>
                                    <div className="flex flex-wrap gap-2">
                                        {(profile?.skills || 'Rust, React, Kubernetes').split(',').map((skill: string) => (
                                            <span key={skill} className="px-3 py-1 bg-white/5 text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-white/5 hover:border-indigo-electric/30 transition-colors">
                                                {skill.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Strength Card */}
                        <div className="glass-card p-6 border-white/5">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-white">Node Health</h3>
                                <Zap size={18} className="text-amber-400" />
                            </div>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-3">
                                <div className="h-full bg-gradient-to-r from-indigo-electric to-teal-vibrant w-[85%] rounded-full shadow-[0_0_10px_rgba(79,70,229,0.5)]"></div>
                            </div>
                            <p className="text-xs text-slate-400 font-medium">85% Optimization — <span className="text-teal-vibrant">Elite Status</span></p>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="w-full lg:w-3/4 space-y-8">
                        {/* Greeting Section */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-bold text-white tracking-tight">Active Ops, {profile?.fullName?.split(' ')[0] || 'Alex'}</h1>
                                <p className="text-slate-400 mt-1 font-medium italic">Systems operational. {applications.filter(a => a.status === 'Interview').length} high-priority meetings scheduled.</p>
                            </div>
                            <button className="btn-primary-outline px-6 py-3 rounded-xl border-white/10 text-white font-bold text-sm bg-white/5 hover:bg-white/10">
                                Export Analytics
                            </button>
                        </div>

                        {/* Recent Applications Table */}
                        <section>
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-1 h-6 bg-indigo-electric rounded-full"></div>
                                    <h3 className="text-xl font-bold text-white">Application Ledger</h3>
                                </div>
                                <button className="text-slate-400 text-sm font-bold uppercase tracking-tighter hover:text-white transition-colors">Operational History</button>
                            </div>
                            <div className="glass-card overflow-hidden border-white/5">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="bg-white/[0.02] text-slate-500 uppercase text-[10px] font-bold tracking-[0.2em]">
                                            <th className="px-8 py-5">Corporate Entitiy</th>
                                            <th className="px-8 py-5">Sync Date</th>
                                            <th className="px-8 py-5">Status</th>
                                            <th className="px-8 py-5"></th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-white/5">
                                        {applications.map((app) => (
                                            <tr key={app.jobId} className="hover:bg-white/[0.03] transition-colors group">
                                                <td className="px-8 py-6">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-10 h-10 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-400 group-hover:text-indigo-electric group-hover:border-indigo-electric/30 transition-all">
                                                            {app.companyName.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="text-white font-bold group-hover:text-indigo-electric transition-colors">{app.companyName}</p>
                                                            <p className="text-xs text-slate-500 font-medium tracking-tight uppercase">{app.jobTitle}</p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-8 py-6 text-sm text-slate-400 font-medium">/ {new Date(app.appliedDate).toLocaleDateString()}</td>
                                                <td className="px-8 py-6">
                                                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getStatusColor(app.status)}`}>
                                                        {app.status}
                                                    </span>
                                                </td>
                                                <td className="px-8 py-6 text-right">
                                                    <button className="p-2 text-slate-500 hover:text-white bg-white/5 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><MoreVertical size={16} /></button>
                                                </td>
                                            </tr>
                                        ))}
                                        {applications.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-8 py-16 text-center text-slate-600 font-medium italic">
                                                    System awaiting first deployment request.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                            {/* Recommended Jobs */}
                            <section>
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        <div className="w-1 h-6 bg-teal-vibrant rounded-full"></div>
                                        <h3 className="text-xl font-bold text-white">Recommended Syncs</h3>
                                    </div>
                                    <button className="text-teal-vibrant text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">Explore <ChevronRight size={16} /></button>
                                </div>
                                <div className="space-y-4">
                                    {recommendedJobs.slice(0, 3).map((job, i) => (
                                        <div key={job.id} className="glass-card p-6 border-white/5 hover:bg-white/[0.04] transition-all group relative overflow-hidden">
                                            <div className="flex items-start justify-between relative z-10">
                                                <div className="flex gap-4">
                                                    <div className="w-12 h-12 rounded-xl bg-slate-800 border border-white/10 flex items-center justify-center text-teal-vibrant font-bold">
                                                        {job.companyName[0]}
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-white group-hover:text-teal-vibrant transition-colors">{job.title}</h4>
                                                        <p className="text-xs text-slate-500 font-medium uppercase tracking-wider">{job.companyName}</p>
                                                    </div>
                                                </div>
                                                <button className="p-2 text-slate-500 hover:text-white bg-white/5 rounded-lg">
                                                    <Layout size={16} />
                                                </button>
                                            </div>
                                            <div className="mt-4 flex items-center gap-3">
                                                <div className="px-3 py-1 bg-white/5 rounded-lg text-slate-400 text-[10px] font-bold uppercase tracking-widest border border-white/5">
                                                    {job.location}
                                                </div>
                                                <div className="px-3 py-1 bg-white/5 rounded-lg text-slate-400 text-[10px] font-bold uppercase tracking-widest border border-white/5">
                                                    $140k - $190k
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* Upcoming Interviews */}
                            <section>
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-1 h-6 bg-purple-500 rounded-full"></div>
                                    <h3 className="text-xl font-bold text-white">Strategic Briefings</h3>
                                </div>
                                <div className="space-y-4">
                                    {applications.filter(a => a.status === 'Interview').map((app, i) => (
                                        <div key={i} className="glass-card p-6 border-purple-500/20 bg-purple-500/[0.02] relative overflow-hidden group">
                                            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full -mr-12 -mt-12 blur-2xl"></div>
                                            <div className="flex items-center gap-4 mb-6">
                                                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex flex-col items-center justify-center text-purple-400 border border-purple-500/20 leading-none">
                                                    <span className="text-[10px] font-bold uppercase mb-1">Feb</span>
                                                    <span className="text-2xl font-bold">14</span>
                                                </div>
                                                <div>
                                                    <p className="font-bold text-white text-lg group-hover:text-purple-400 transition-colors">Technical Debrief</p>
                                                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">{app.companyName}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center justify-between text-xs text-slate-400 font-bold mb-6">
                                                <span className="flex items-center gap-1.5"><Calendar size={14} className="text-purple-400" /> 10:30 GTM-5</span>
                                                <span className="flex items-center gap-1.5"><Video size={14} className="text-teal-vibrant" /> Secure Link Ready</span>
                                            </div>
                                            <button className="btn-primary w-full py-3 rounded-2xl shadow-[0_0_20px_rgba(168,85,247,0.2)] font-bold">
                                                Initiate Uplink
                                            </button>
                                        </div>
                                    ))}
                                    {applications.filter(a => a.status === 'Interview').length === 0 && (
                                        <div className="glass-card p-12 border-dashed border-white/5 flex flex-col items-center justify-center text-center">
                                            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-600 mb-4 font-bold border border-white/5">
                                                <Calendar size={24} />
                                            </div>
                                            <p className="text-slate-500 text-sm font-medium italic">No briefings in the current queue.</p>
                                        </div>
                                    )}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicantDashboard;
