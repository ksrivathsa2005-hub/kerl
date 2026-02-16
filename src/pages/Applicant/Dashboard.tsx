import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    MapPin,
    Briefcase,
    Star,
    CheckCircle,
    Calendar,
    ChevronRight,
    Zap,
    Bookmark,
    BookmarkCheck,
    Clock,
    XCircle,
    Award,
    ExternalLink,
    Trash2,
    Brain
} from 'lucide-react';

const PIPELINE_STAGES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Hired'] as const;

const ApplicantDashboard: React.FC = () => {
    const navigate = useNavigate();
    const [applications, setApplications] = useState<any[]>([]);
    const [profile, setProfile] = useState<any>(null);
    const [recommendedJobs, setRecommendedJobs] = useState<any[]>([]);
    const [savedJobs, setSavedJobs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'applications' | 'saved'>('applications');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [appsResp, profileResp, recResp, savedResp] = await Promise.all([
                    jobService.getMyApplications(),
                    jobService.getProfile(),
                    jobService.getRecommendedJobs(),
                    jobService.getSavedJobs()
                ]);
                setApplications(appsResp.data);
                setProfile(profileResp.data);
                setRecommendedJobs(recResp.data);
                setSavedJobs(savedResp.data);
            } catch (err) {
                console.error("Failed to fetch dashboard data", err);
                notify.error("Failed to load dashboard data");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleUnsaveJob = async (jobId: number) => {
        try {
            await jobService.unsaveJob(jobId);
            setSavedJobs(prev => prev.filter(j => j.jobId !== jobId));
            notify.success('Job removed from saved list');
        } catch {
            notify.error('Failed to remove saved job');
        }
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { icon: any; className: string }> = {
            'Applied': { icon: Clock, className: 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20' },
            'Shortlisted': { icon: Award, className: 'bg-teal-vibrant/10 text-teal-vibrant border-teal-vibrant/20' },
            'Interview Scheduled': { icon: Calendar, className: 'bg-indigo-electric/10 text-indigo-electric border-indigo-electric/20' },
            'Hired': { icon: CheckCircle, className: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' },
            'Rejected': { icon: XCircle, className: 'bg-red-500/10 text-red-500 border-red-500/20' }
        };
        return badges[status] || badges['Applied'];
    };

    // Pipeline progress for an application
    const getPipelineProgress = (status: string) => {
        if (status === 'Rejected') return -1;
        const idx = PIPELINE_STAGES.indexOf(status as any);
        return idx >= 0 ? idx : 0;
    };

    const profileStrength = () => {
        if (!profile) return 0;
        let score = 0;
        if (profile.fullName) score += 15;
        if (profile.currentJobTitle) score += 15;
        if (profile.skills) score += 20;
        if (profile.yearsOfExperience) score += 10;
        if (profile.linkedInURL) score += 10;
        if (profile.resumeUrl) score += 20;
        if (profile.address) score += 10;
        return Math.min(score, 100);
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-teal-vibrant border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium italic">Loading dashboard...</p>
                </div>
            </div>
        );
    }

    const strength = profileStrength();

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-navy pt-24 pb-12 px-4 md:px-8">
            <div className="max-w-[1440px] mx-auto">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Column: Profile Snapshot */}
                    <aside className="w-full lg:w-1/4 space-y-6">
                        {/* Profile Card */}
                        <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden group">
                            <div className="h-24 bg-gradient-to-r from-indigo-electric/20 to-teal-vibrant/20 relative">
                                <div className="absolute -bottom-12 left-6">
                                    <div className="w-24 h-24 rounded-2xl border-4 border-white dark:border-dark-navy shadow-2xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center overflow-hidden">
                                        <div className="w-full h-full bg-gradient-to-br from-indigo-electric to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
                                            {profile?.fullName?.[0] || 'A'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="pt-16 px-6 pb-6">
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-1 group-hover:text-indigo-electric transition-colors">{profile?.fullName || 'User'}</h2>
                                <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-6">{profile?.currentJobTitle || 'Job Seeker'}</p>

                                <div className="space-y-4 py-6 border-y border-gray-100 dark:border-white/5">
                                    <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-slate-300">
                                        <div className="w-8 h-8 rounded-lg bg-indigo-electric/10 flex items-center justify-center text-indigo-electric">
                                            <MapPin size={16} />
                                        </div>
                                        {profile?.address || 'Not specified'}
                                    </div>
                                    <div className="flex items-center gap-3 text-sm text-gray-700 dark:text-slate-300">
                                        <div className="w-8 h-8 rounded-lg bg-teal-vibrant/10 flex items-center justify-center text-teal-vibrant">
                                            <Briefcase size={16} />
                                        </div>
                                        {profile?.yearsOfExperience ? `${profile.yearsOfExperience} years experience` : 'Not specified'}
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Skills</p>
                                    <div className="flex flex-wrap gap-2">
                                        {profile?.skills ? profile.skills.split(',').map((skill: string) => (
                                            <span key={skill} className="px-3 py-1 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-slate-300 text-[10px] font-bold uppercase tracking-wider rounded-lg border border-gray-200 dark:border-white/5 hover:border-indigo-electric/30 transition-colors">
                                                {skill.trim()}
                                            </span>
                                        )) : <span className="text-xs text-slate-400 italic">No skills added</span>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Strength Card */}
                        <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="font-bold text-gray-900 dark:text-white">Profile Strength</h3>
                                <Zap size={18} className="text-amber-400" />
                            </div>
                            <div className="w-full h-2 bg-gray-100 dark:bg-white/5 rounded-full overflow-hidden mb-3">
                                <div className="h-full bg-gradient-to-r from-indigo-electric to-teal-vibrant rounded-full" style={{ width: `${strength}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                                {strength}% Complete — {strength >= 80 ? <span className="text-teal-vibrant">Excellent</span> : strength >= 50 ? <span className="text-amber-400">Good</span> : <span className="text-red-400">Needs work</span>}
                            </p>
                            {strength < 80 && (
                                <button
                                    onClick={() => navigate('/applicant/profile')}
                                    className="mt-3 text-xs text-indigo-electric font-bold hover:underline"
                                >
                                    Complete your profile →
                                </button>
                            )}
                        </div>

                        {/* Quick Stats */}
                        <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-4">Quick Stats</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Total Applications</span>
                                    <span className="font-bold text-gray-900 dark:text-white">{applications.length}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Shortlisted</span>
                                    <span className="font-bold text-teal-vibrant">{applications.filter(a => a.status === 'Shortlisted').length}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Interviews</span>
                                    <span className="font-bold text-indigo-electric">{applications.filter(a => a.status === 'Interview Scheduled').length}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500">Saved Jobs</span>
                                    <span className="font-bold text-amber-400">{savedJobs.length}</span>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* Main Content Area */}
                    <div className="w-full lg:w-3/4 space-y-8">
                        {/* Greeting Section */}
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                            <div>
                                <h1 className="text-4xl font-bold text-gray-900 dark:text-white tracking-tight">Welcome, {profile?.fullName?.split(' ')[0] || 'User'}</h1>
                                <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">
                                    {applications.filter(a => a.status === 'Interview Scheduled').length > 0
                                        ? `You have ${applications.filter(a => a.status === 'Interview Scheduled').length} upcoming interview(s).`
                                        : 'Track your applications and discover new opportunities.'}
                                </p>
                            </div>
                            <div className="flex items-center gap-3">
                            <button
                                onClick={() => navigate('/jobs')}
                                className="px-6 py-3 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 flex items-center gap-2"
                            >
                                <Briefcase size={16} /> Browse Jobs
                            </button>
                            <button
                                onClick={() => navigate('/applicant/mock')}
                                className="px-6 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold text-sm hover:from-purple-700 hover:to-indigo-700 transition-all shadow-lg shadow-purple-600/30 flex items-center gap-2"
                            >
                                <Brain size={16} /> Mock Arena
                            </button>
                        </div>
                        </div>

                        {/* Tab Switcher */}
                        <div className="flex gap-1 bg-gray-100 dark:bg-white/5 rounded-xl p-1 w-fit border border-gray-200 dark:border-white/10">
                            <button
                                onClick={() => setActiveTab('applications')}
                                className={`px-5 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'applications' ? 'bg-white dark:bg-indigo-electric text-gray-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-gray-700 dark:hover:text-slate-300'}`}
                            >
                                My Applications ({applications.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('saved')}
                                className={`px-5 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-1.5 ${activeTab === 'saved' ? 'bg-white dark:bg-indigo-electric text-gray-900 dark:text-white shadow-sm' : 'text-slate-500 hover:text-gray-700 dark:hover:text-slate-300'}`}
                            >
                                <Bookmark size={14} /> Saved Jobs ({savedJobs.length})
                            </button>
                        </div>

                        {/* Applications Tab */}
                        {activeTab === 'applications' && (
                            <section className="space-y-4">
                                {applications.map((app) => {
                                    const badge = getStatusBadge(app.status);
                                    const progress = getPipelineProgress(app.status);
                                    const BadgeIcon = badge.icon;

                                    return (
                                        <div key={app.jobId} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 hover:shadow-lg dark:hover:bg-white/[0.04] transition-all group">
                                            <div className="flex flex-col md:flex-row md:items-center gap-4">
                                                <div className="flex items-center gap-4 flex-grow">
                                                    <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 flex items-center justify-center font-bold text-gray-500 dark:text-slate-400 group-hover:text-indigo-electric group-hover:border-indigo-electric/30 transition-all text-lg">
                                                        {app.companyName?.charAt(0) || '?'}
                                                    </div>
                                                    <div>
                                                        <p className="text-gray-900 dark:text-white font-bold group-hover:text-indigo-electric transition-colors">{app.jobTitle}</p>
                                                        <p className="text-xs text-slate-500 font-medium">{app.companyName} • Applied {new Date(app.appliedDate).toLocaleDateString()}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.className}`}>
                                                        <BadgeIcon size={12} /> {app.status}
                                                    </span>
                                                    {app.statusChangedDate && (
                                                        <span className="text-[10px] text-slate-400 font-medium">
                                                            Updated {new Date(app.statusChangedDate).toLocaleDateString()}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Pipeline Progress */}
                                            {progress >= 0 && (
                                                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
                                                    <div className="flex items-center gap-1">
                                                        {PIPELINE_STAGES.map((stage, idx) => (
                                                            <React.Fragment key={stage}>
                                                                <div className={`flex items-center gap-1 text-[10px] font-bold ${idx <= progress ? 'text-indigo-electric' : 'text-slate-400'}`}>
                                                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[8px] font-bold ${idx <= progress ? 'bg-indigo-electric text-white' : 'bg-gray-200 dark:bg-white/10 text-slate-400'}`}>
                                                                        {idx < progress ? '✓' : idx + 1}
                                                                    </div>
                                                                    <span className="hidden sm:inline">{stage}</span>
                                                                </div>
                                                                {idx < PIPELINE_STAGES.length - 1 && (
                                                                    <div className={`flex-1 h-0.5 mx-1 rounded ${idx < progress ? 'bg-indigo-electric' : 'bg-gray-200 dark:bg-white/10'}`}></div>
                                                                )}
                                                            </React.Fragment>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                            {app.status === 'Rejected' && (
                                                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5">
                                                    <p className="text-xs text-red-400 font-medium flex items-center gap-1">
                                                        <XCircle size={12} /> Application was not selected to proceed.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                {applications.length === 0 && (
                                    <div className="text-center py-20 bg-white dark:bg-white/5 border-dashed border border-gray-200 dark:border-white/10 rounded-2xl">
                                        <Briefcase size={40} className="mx-auto text-slate-400 mb-4" />
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No applications yet</h3>
                                        <p className="text-slate-500 mb-4">Start applying to jobs to track your progress here.</p>
                                        <button onClick={() => navigate('/jobs')} className="px-6 py-2 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all">
                                            Browse Jobs
                                        </button>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Saved Jobs Tab */}
                        {activeTab === 'saved' && (
                            <section className="space-y-4">
                                {savedJobs.map((saved) => (
                                    <div key={saved.jobId} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 hover:shadow-lg dark:hover:bg-white/[0.04] transition-all group">
                                        <div className="flex flex-col md:flex-row md:items-center gap-4">
                                            <div className="flex items-center gap-4 flex-grow">
                                                <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 flex items-center justify-center font-bold text-amber-500 text-lg">
                                                    <BookmarkCheck size={20} />
                                                </div>
                                                <div>
                                                    <p className="text-gray-900 dark:text-white font-bold group-hover:text-indigo-electric transition-colors">{saved.jobTitle}</p>
                                                    <p className="text-xs text-slate-500 font-medium">{saved.companyName} • {saved.location}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-xs text-slate-400">Saved {new Date(saved.savedDate).toLocaleDateString()}</span>
                                                <button
                                                    onClick={() => navigate(`/jobs/${saved.jobId}`)}
                                                    className="px-3 py-1.5 bg-indigo-electric text-white rounded-lg text-xs font-bold hover:bg-indigo-600 transition-all flex items-center gap-1"
                                                >
                                                    <ExternalLink size={12} /> View
                                                </button>
                                                <button
                                                    onClick={() => handleUnsaveJob(saved.jobId)}
                                                    className="p-1.5 text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {savedJobs.length === 0 && (
                                    <div className="text-center py-20 bg-white dark:bg-white/5 border-dashed border border-gray-200 dark:border-white/10 rounded-2xl">
                                        <Bookmark size={40} className="mx-auto text-slate-400 mb-4" />
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">No saved jobs</h3>
                                        <p className="text-slate-500 mb-4">Bookmark jobs you're interested in to find them easily later.</p>
                                        <button onClick={() => navigate('/jobs')} className="px-6 py-2 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all">
                                            Browse Jobs
                                        </button>
                                    </div>
                                )}
                            </section>
                        )}

                        {/* Recommended Jobs */}
                        <section>
                            <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="w-1 h-6 bg-teal-vibrant rounded-full"></div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Recommended For You</h3>
                                </div>
                                <button onClick={() => navigate('/jobs')} className="text-teal-vibrant text-sm font-bold flex items-center gap-1 hover:gap-2 transition-all">
                                    View All <ChevronRight size={16} />
                                </button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                {recommendedJobs.slice(0, 3).map((job) => (
                                    <div key={job.id} onClick={() => navigate(`/jobs/${job.id}`)} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-5 hover:shadow-lg dark:hover:bg-white/[0.04] transition-all cursor-pointer group">
                                        <div className="flex items-start gap-3 mb-3">
                                            <div className="w-10 h-10 rounded-xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 flex items-center justify-center text-teal-vibrant font-bold">
                                                {job.companyName?.[0] || '?'}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-gray-900 dark:text-white text-sm group-hover:text-teal-vibrant transition-colors">{job.title}</h4>
                                                <p className="text-xs text-slate-500 font-medium">{job.companyName}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/5 rounded text-[10px] font-bold text-slate-500 border border-gray-200 dark:border-white/5 uppercase">
                                                {job.location}
                                            </span>
                                            {job.jobType && (
                                                <span className="px-2 py-0.5 bg-gray-100 dark:bg-white/5 rounded text-[10px] font-bold text-slate-500 border border-gray-200 dark:border-white/5 uppercase">
                                                    {job.jobType}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ApplicantDashboard;
