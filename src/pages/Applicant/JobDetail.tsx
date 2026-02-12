import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import {
    MapPin,
    Briefcase,
    Clock,
    DollarSign,
    ChevronLeft,
    Bookmark,
    ArrowRight,
    Building2,
    Calendar,
    Globe,
    Zap,
    CheckCircle2
} from 'lucide-react';

const JobDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [applying, setApplying] = useState(false);

    useEffect(() => {
        const fetchJob = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const response = await jobService.getJobById(parseInt(id));
                setJob(response.data);
            } catch (err) {
                console.error("Failed to fetch job details", err);
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const handleApply = async () => {
        if (!id) return;
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'Applicant') {
            alert('Security clearance required. Please login as an Applicant.');
            return;
        }

        setApplying(true);
        try {
            await jobService.apply(parseInt(id));
            alert('Deployment request submitted successfully!');
        } catch (err: any) {
            alert(err.response?.data || 'Sync failure.');
        } finally {
            setApplying(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-electric border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-medium italic">Retrieving Node Data...</p>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-dark-navy flex flex-col items-center justify-center text-white px-4">
                <h2 className="text-2xl font-bold mb-4">Node Not Found</h2>
                <button
                    onClick={() => navigate('/jobs')}
                    className="flex items-center gap-2 text-indigo-electric font-bold hover:underline"
                >
                    <ChevronLeft size={20} /> Back to Matrix
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dark-navy pt-24 pb-12 antialiased">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-8">
                    <button onClick={() => navigate('/')} className="hover:text-indigo-electric transition-colors">Home</button>
                    <ChevronLeft size={12} className="rotate-180 text-slate-700" />
                    <button onClick={() => navigate('/jobs')} className="hover:text-indigo-electric transition-colors">Nodes</button>
                    <ChevronLeft size={12} className="rotate-180 text-slate-700" />
                    <span className="text-white">Vector {id}</span>
                </nav>

                {/* Header Section */}
                <header className="glass-card p-6 md:p-10 mb-8 border-white/10 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-electric/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-electric/10 transition-all duration-700"></div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                        <div className="flex items-start gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-3xl text-indigo-electric shadow-2xl">
                                {job.companyName.charAt(0)}
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-white mb-3 tracking-tighter">{job.title}</h1>
                                <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-slate-400 font-bold text-[11px] uppercase tracking-widest">
                                    <div className="flex items-center gap-2 border-r border-white/10 pr-6">
                                        <Building2 size={16} className="text-indigo-electric" />
                                        <span>{job.companyName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 border-r border-white/10 pr-6">
                                        <MapPin size={16} className="text-teal-vibrant" />
                                        <span>{job.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-indigo-electric" />
                                        <span>Sync Active</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-6">
                                    <span className="px-4 py-1.5 bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 text-[10px] font-black rounded-lg uppercase tracking-wider">Full-time deployment</span>
                                    <span className="px-4 py-1.5 bg-teal-vibrant/10 text-teal-vibrant border border-teal-vibrant/20 text-[10px] font-black rounded-lg uppercase tracking-wider">$140k - $180k Credits</span>
                                    <span className="px-4 py-1.5 bg-white/5 text-slate-400 border border-white/10 text-[10px] font-black rounded-lg uppercase tracking-wider">{job.yearsOfExperienceRequired}+ Experience Vectors</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button className="flex-1 md:flex-none px-6 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all flex items-center justify-center gap-3 active:scale-95 group/save">
                                <Bookmark size={20} className="group-hover/save:fill-indigo-electric group-hover/save:text-indigo-electric transition-all" />
                                Save Vector
                            </button>
                            <button
                                onClick={handleApply}
                                disabled={applying}
                                className="flex-1 md:flex-none px-10 py-4 bg-indigo-electric text-white font-black rounded-2xl hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-electric/30 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                            >
                                {applying ? 'Initializing...' : 'Initialize Uplink'}
                                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                            </button>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Job Details */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Job Description */}
                        <section className="glass-card p-8 md:p-10 border-white/5 relative overflow-hidden">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-electric to-teal-vibrant rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]"></div>
                                <h2 className="text-xl font-black text-white uppercase tracking-widest">Protocol Description</h2>
                            </div>
                            <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed font-medium">
                                <p className="mb-6 whitespace-pre-wrap">{job.description}</p>
                            </div>
                        </section>

                        {/* Skills */}
                        <section className="glass-card p-8 md:p-10 border-white/5">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-teal-vibrant to-indigo-electric rounded-full shadow-[0_0_15px_rgba(20,184,166,0.5)]"></div>
                                <h2 className="text-xl font-black text-white uppercase tracking-widest">Required Modules</h2>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {(job.mandatorySkills || '').split(',').map((skill: string) => (
                                    <span key={skill} className="px-5 py-2.5 bg-white/5 border border-white/10 text-slate-300 rounded-xl text-xs font-bold uppercase tracking-widest hover:border-indigo-electric/40 hover:bg-indigo-electric/5 transition-all cursor-default">
                                        {skill.trim()}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Experience */}
                        <section className="glass-card p-8 md:p-10 border-white/5">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-electric to-purple-600 rounded-full shadow-[0_0_15px_rgba(168,85,247,0.5)]"></div>
                                <h2 className="text-xl font-black text-white uppercase tracking-widest">Validation Criteria</h2>
                            </div>
                            <ul className="space-y-6">
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-teal-vibrant/10 text-teal-vibrant border border-teal-vibrant/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-slate-300 font-medium">{job.yearsOfExperienceRequired}+ units of experience in related sectors.</span>
                                </li>
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-slate-300 font-medium">Verified expertise in the highlighted modules above.</span>
                                </li>
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-slate-300 font-medium">Clearance to operate in {job.location} or remote parameters.</span>
                                </li>
                            </ul>
                        </section>

                        {/* Final Action */}
                        <div className="relative group overflow-hidden rounded-[2rem] p-1">
                            <div className="absolute inset-0 bg-gradient-to-r from-indigo-electric via-teal-vibrant to-indigo-electric animate-gradient-x opacity-20 group-hover:opacity-40 transition-opacity"></div>
                            <div className="relative bg-dark-navy/90 backdrop-blur-3xl rounded-[1.9rem] p-10 flex flex-col items-center text-center gap-6 border border-white/5">
                                <Zap className="text-amber-400 animate-pulse" size={40} />
                                <h3 className="text-2xl font-black text-white uppercase tracking-tighter">Ready for deployment?</h3>
                                <p className="text-slate-400 font-medium max-w-md">Sync your profile with {job.companyName} and establish new industry benchmarks.</p>
                                <button
                                    onClick={handleApply}
                                    className="mt-2 px-12 py-4 bg-white text-dark-navy font-black rounded-2xl hover:bg-slate-200 transition-all shadow-2xl active:scale-95 uppercase tracking-widest text-sm"
                                >
                                    Confirm Strategic Join
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Sidebar */}
                    <aside className="lg:col-span-4 space-y-8">
                        {/* Company Overview */}
                        <section className="glass-card overflow-hidden border-white/5">
                            <div className="h-28 bg-gradient-to-br from-indigo-600 to-indigo-900 relative">
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                                <div className="absolute -bottom-10 left-8">
                                    <div className="w-20 h-20 rounded-2xl bg-slate-900 border-4 border-dark-navy p-4 shadow-2xl flex items-center justify-center font-black text-2xl text-white">
                                        {job.companyName.charAt(0)}
                                    </div>
                                </div>
                            </div>
                            <div className="p-8 pt-12">
                                <h3 className="text-xl font-black text-white mb-1">{job.companyName}</h3>
                                <p className="text-[10px] font-black text-indigo-electric uppercase tracking-[0.2em] mb-4">Enterprise Sector Alpha</p>
                                <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8">
                                    {job.companyName} is a lead sector architect driving innovation in cloud infrastructure and neural networking.
                                </p>
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-slate-500">Fleet Magnitude</span>
                                        <span className="text-white">500 - 1,000</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-slate-500">HQ Coordinate</span>
                                        <span className="text-white">{job.location}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                                        <span className="text-slate-500">Operational Since</span>
                                        <span className="text-white">2012</span>
                                    </div>
                                </div>
                                <button className="w-full py-3 bg-white/5 border border-white/10 hover:border-indigo-electric/30 hover:bg-indigo-electric/5 text-slate-300 text-xs font-black uppercase tracking-widest rounded-xl transition-all">
                                    View Sector Profile
                                </button>
                            </div>
                        </section>

                        {/* Location Preview */}
                        <section className="glass-card p-4 border-white/5">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest p-4 pb-2">Target Location</h3>
                            <div className="relative rounded-2xl overflow-hidden h-48 bg-slate-800 border border-white/5">
                                <div className="absolute inset-0 bg-gradient-to-b from-indigo-electric/20 to-transparent z-10"></div>
                                <div className="absolute inset-0 flex items-center justify-center z-20">
                                    <div className="w-12 h-12 bg-indigo-electric rounded-full border-4 border-dark-navy flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.6)] animate-bounce">
                                        <MapPin size={24} className="text-white" />
                                    </div>
                                </div>
                                <div className="absolute bottom-4 left-4 right-4 bg-dark-navy/80 backdrop-blur-xl p-3 rounded-xl border border-white/10 z-20">
                                    <p className="text-[10px] font-bold text-white uppercase tracking-widest leading-tight">
                                        Sector HQ: {job.location}
                                    </p>
                                </div>
                            </div>
                        </section>

                        {/* Similar Jobs Preview */}
                        <section className="glass-island p-8 rounded-[2rem]">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6 flex items-center gap-2">
                                <Globe size={16} className="text-indigo-electric" /> Similar Vectors
                            </h3>
                            <div className="space-y-6">
                                {[1, 2].map((i) => (
                                    <div key={i} className="group cursor-pointer">
                                        <div className="flex gap-4 items-start mb-3">
                                            <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 font-bold group-hover:text-indigo-electric group-hover:border-indigo-electric/30 transition-all">
                                                C
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="text-xs font-bold text-white group-hover:text-indigo-electric transition-colors truncate uppercase tracking-wider">Parallel Role {i}</h4>
                                                <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mt-0.5">Corporate Sub-Sys</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[9px] text-slate-500 font-black uppercase tracking-[0.15em]">Remote • $120k+</span>
                                            <ArrowRight size={14} className="text-slate-700 group-hover:text-indigo-electric transition-all" />
                                        </div>
                                        {i === 1 && <div className="h-px bg-white/5 mt-6"></div>}
                                    </div>
                                ))}
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </div>
    );
};

export default JobDetail;
