import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import {
    Search,
    MapPin,
    Briefcase,
    Clock,
    DollarSign,
    Filter,
    ChevronLeft,
    ChevronRight,
    Bookmark,
    Sparkles,
    Globe,
    Zap
} from 'lucide-react';

const JobSearch: React.FC = () => {
    const navigate = useNavigate();
    const [jobs, setJobs] = useState<any[]>([]);
    const [filters, setFilters] = useState({
        role: '',
        location: '',
        workMode: [] as string[],
        experience: '',
        jobType: [] as string[]
    });
    const [loading, setLoading] = useState(false);
    const [stats, setStats] = useState({ count: 0 });

    const fetchJobs = async () => {
        setLoading(true);
        try {
            const apiFilters = {
                role: filters.role,
                location: filters.location,
                experience: filters.experience
            };
            const response = await jobService.getAll(apiFilters);
            setJobs(response.data);
            setStats({ count: response.data.length });
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJobs();
    }, []);

    const handleApply = async (jobId: number) => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        if (!token || role !== 'Applicant') {
            alert('Security clearance required. Please login as an Applicant.');
            return;
        }

        try {
            await jobService.apply(jobId);
            alert('Deployment request submitted successfully!');
        } catch (err: any) {
            alert(err.response?.data || 'Sync failure.');
        }
    };

    return (
        <div className="min-h-screen bg-dark-navy pt-24 pb-12 antialiased">
            {/* Top Search Bar - Glassmorphic */}
            <section className="relative mb-12">
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-electric/5 to-transparent pointer-events-none h-64"></div>
                <div className="max-w-7xl mx-auto px-4 relative">
                    <div className="glass-card p-2 md:p-3 flex flex-col md:flex-row gap-2 border-white/10 shadow-2xl">
                        <div className="flex-1 relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-electric transition-colors" size={20} />
                            <input
                                className="w-full pl-12 pr-4 py-4 bg-white/5 text-white placeholder-slate-500 rounded-xl outline-none focus:bg-white/10 border border-transparent focus:border-indigo-electric/30 transition-all font-medium"
                                placeholder="Quantum Architect, Neural Dev, or Cybersec..."
                                type="text"
                                value={filters.role}
                                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                            />
                        </div>
                        <div className="flex-1 relative group">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-teal-vibrant transition-colors" size={20} />
                            <input
                                className="w-full pl-12 pr-4 py-4 bg-white/5 text-white placeholder-slate-500 rounded-xl outline-none focus:bg-white/10 border border-transparent focus:border-teal-vibrant/30 transition-all font-medium"
                                placeholder="Neo Tokyo, Mars Colony, or Remote..."
                                type="text"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                            />
                        </div>
                        <button
                            onClick={fetchJobs}
                            className="bg-indigo-electric text-white px-10 py-4 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/20 flex items-center justify-center gap-2 group active:scale-95"
                        >
                            <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                            Scan Matrix
                        </button>
                    </div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Sidebar (Filters) */}
                    <aside className="w-full lg:w-80 flex-shrink-0">
                        <div className="sticky top-28 space-y-6">
                            <div className="glass-card p-6 border-white/5">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-2 text-white font-bold tracking-tight">
                                        <Filter size={18} className="text-indigo-electric" />
                                        Parameters
                                    </div>
                                    <button
                                        onClick={() => setFilters({ role: '', location: '', workMode: [], experience: '', jobType: [] })}
                                        className="text-[10px] font-bold text-slate-500 hover:text-indigo-electric uppercase tracking-widest transition-colors"
                                    >
                                        Hard Reset
                                    </button>
                                </div>

                                {/* Filter Group: Work Mode */}
                                <div className="space-y-4 mb-8">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Operational Mode</h3>
                                    <div className="space-y-3">
                                        {['Remote', 'On-site', 'Hybrid'].map(mode => (
                                            <label key={mode} className="flex items-center justify-between cursor-pointer group">
                                                <span className="text-sm text-slate-300 group-hover:text-white transition-colors">{mode}</span>
                                                <input
                                                    className="w-5 h-5 rounded border-white/10 bg-white/5 text-indigo-electric focus:ring-indigo-electric/20 accent-indigo-electric"
                                                    type="checkbox"
                                                    checked={filters.workMode.includes(mode)}
                                                    onChange={() => {
                                                        const newModes = filters.workMode.includes(mode)
                                                            ? filters.workMode.filter(m => m !== mode)
                                                            : [...filters.workMode, mode];
                                                        setFilters({ ...filters, workMode: newModes });
                                                    }}
                                                />
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="h-px bg-white/5 my-6"></div>

                                {/* Filter Group: Experience Level */}
                                <div className="space-y-4 mb-8">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Level Factor</h3>
                                    <select
                                        className="w-full bg-white/5 border border-white/10 text-white rounded-xl py-3 px-4 text-sm focus:border-indigo-electric/30 focus:ring-0 outline-none transition-all cursor-pointer"
                                        value={filters.experience}
                                        onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                                    >
                                        <option value="" className="bg-slate-900">Any Magnitude</option>
                                        <option value="0" className="bg-slate-900">Initiate (0+ yrs)</option>
                                        <option value="2" className="bg-slate-900">Adept (2+ yrs)</option>
                                        <option value="5" className="bg-slate-900">Master (5+ yrs)</option>
                                        <option value="10" className="bg-slate-900">Overseer (10+ yrs)</option>
                                    </select>
                                </div>

                                <div className="h-px bg-white/5 my-6"></div>

                                {/* Filter Group: Job Type */}
                                <div className="space-y-4">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Deployment Type</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {['Full-time', 'Contract', 'Part-time'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => {
                                                    const newTypes = filters.jobType.includes(type)
                                                        ? filters.jobType.filter(t => t !== type)
                                                        : [...filters.jobType, type];
                                                    setFilters({ ...filters, jobType: newTypes });
                                                }}
                                                className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border ${filters.jobType.includes(type)
                                                    ? 'bg-indigo-electric/20 border-indigo-electric/40 text-indigo-electric'
                                                    : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                                                    }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="glass-card p-6 border-indigo-electric/10 bg-indigo-electric/[0.02] relative overflow-hidden">
                                <Zap className="absolute -right-4 -bottom-4 text-indigo-electric/10" size={80} />
                                <h4 className="text-white font-bold text-sm mb-2 relative z-10">Premium Match</h4>
                                <p className="text-xs text-slate-400 leading-relaxed mb-4 relative z-10">Let our agentic AI find your perfect career vector based on your neural profile.</p>
                                <button className="w-full py-2.5 bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/30 rounded-lg text-xs font-bold hover:bg-indigo-electric hover:text-white transition-all relative z-10">
                                    Enable AI Agent
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Right Content Area (Job List) */}
                    <div className="flex-1 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 glass-card px-6 py-4 border-white/5">
                            <p className="text-sm font-medium">
                                <span className="text-slate-400">Scan Results:</span> <span className="text-indigo-electric font-bold">{stats.count}</span> <span className="text-slate-400">Available Nodes</span>
                            </p>
                            <div className="flex items-center gap-4">
                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Priority:</span>
                                <select className="bg-transparent border-none font-bold text-white text-sm focus:ring-0 cursor-pointer p-0">
                                    <option className="bg-slate-900">Relevance</option>
                                    <option className="bg-slate-900">Recency</option>
                                    <option className="bg-slate-900">Magnitude</option>
                                </select>
                            </div>
                        </div>

                        {/* Job Card List */}
                        <div className="grid grid-cols-1 gap-4">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <div key={i} className="glass-card p-6 border-white/5 animate-pulse">
                                        <div className="flex gap-6">
                                            <div className="w-16 h-16 bg-white/5 rounded-2xl"></div>
                                            <div className="flex-1 space-y-4">
                                                <div className="h-4 bg-white/5 rounded w-1/4"></div>
                                                <div className="h-3 bg-white/5 rounded w-1/3"></div>
                                                <div className="flex gap-4">
                                                    <div className="h-3 bg-white/5 rounded w-20"></div>
                                                    <div className="h-3 bg-white/5 rounded w-20"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                jobs.map((job) => (
                                    <div key={job.id} className="glass-card p-6 border-white/5 hover:border-indigo-electric/30 hover:bg-white/[0.04] transition-all group overflow-hidden">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="w-16 h-16 bg-slate-800 border border-white/10 rounded-2xl flex-shrink-0 flex items-center justify-center font-bold text-2xl text-slate-500 group-hover:text-indigo-electric group-hover:border-indigo-electric/30 transition-all shadow-xl">
                                                {job.companyName.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <h3
                                                            onClick={() => navigate(`/jobs/${job.id}`)}
                                                            className="text-xl font-bold text-white group-hover:text-indigo-electric transition-colors cursor-pointer tracking-tight hover:underline"
                                                        >
                                                            {job.title}
                                                        </h3>
                                                        <div className="flex items-center gap-2 text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">
                                                            <Globe size={12} className="text-teal-vibrant" />
                                                            {job.companyName}
                                                        </div>
                                                    </div>
                                                    <button className="p-2 text-slate-500 hover:text-indigo-electric bg-white/5 rounded-xl transition-all">
                                                        <Bookmark size={18} />
                                                    </button>
                                                </div>

                                                <div className="flex flex-wrap gap-4 mt-6">
                                                    <div className="flex items-center gap-1.5 text-slate-300 text-xs font-medium">
                                                        <MapPin size={14} className="text-indigo-electric" />
                                                        {job.location}
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-slate-300 text-xs font-medium">
                                                        <Briefcase size={14} className="text-indigo-electric" />
                                                        Full-time
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-slate-300 text-xs font-medium">
                                                        <DollarSign size={14} className="text-teal-vibrant" />
                                                        $120k - $180k
                                                    </div>
                                                    <div className="flex items-center gap-1.5 text-slate-300 text-xs font-medium">
                                                        <Clock size={14} className="text-indigo-electric" />
                                                        Active
                                                    </div>
                                                </div>

                                                <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-white/5">
                                                    <div className="flex flex-wrap gap-2">
                                                        {(job.mandatorySkills || 'Node.js, AWS').split(',').map((skill: string) => (
                                                            <span key={skill} className="px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:border-indigo-electric/20 transition-colors">
                                                                {skill.trim()}
                                                            </span>
                                                        ))}
                                                    </div>
                                                    <button
                                                        onClick={() => handleApply(job.id)}
                                                        className="px-8 py-3 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/20 whitespace-nowrap active:scale-95"
                                                    >
                                                        Initialize Application
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}

                            {!loading && jobs.length === 0 && (
                                <div className="text-center py-24 glass-card border-dashed border-white/5">
                                    <div className="w-16 h-16 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                        <Search size={32} className="text-slate-600" />
                                    </div>
                                    <h3 className="text-white font-bold text-lg mb-2">No Matching Vectors FOUND</h3>
                                    <p className="text-slate-500 font-medium italic">Adjust your parameters and scan again.</p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        <div className="mt-12 flex items-center justify-center gap-3">
                            <button className="w-12 h-12 flex items-center justify-center rounded-2xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                                <ChevronLeft size={20} />
                            </button>
                            {[1, 2, 3].map(page => (
                                <button key={page} className={`w-12 h-12 flex items-center justify-center rounded-2xl font-bold transition-all ${page === 1 ? 'bg-indigo-electric text-white shadow-lg shadow-indigo-electric/20' : 'border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white'}`}>
                                    {page}
                                </button>
                            ))}
                            <button className="w-12 h-12 flex items-center justify-center rounded-2xl border border-white/10 text-slate-400 hover:bg-white/5 hover:text-white transition-all">
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </main>

            {/* Newsletter Section - Future Tech */}
            <footer className="mt-32 border-t border-white/5 pt-20 pb-12">
                <div className="max-w-4xl mx-auto px-4 text-center">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-electric/10 border border-indigo-electric/20 rounded-full text-indigo-electric text-[10px] font-bold uppercase tracking-widest mb-6">
                        <Zap size={14} /> Neural Alerts
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">Stay ahead of the curve.</h2>
                    <p className="text-slate-400 mb-10 font-medium max-w-lg mx-auto">Get high-priority career opportunities delivered directly to your neural interface.</p>
                    <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                        <input className="flex-1 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-indigo-electric/30 text-white font-medium" placeholder="your@nexus.com" type="email" />
                        <button className="bg-white text-dark-navy px-8 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-all active:scale-95">
                            Subscribe
                        </button>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default JobSearch;
