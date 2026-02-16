import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    Search,
    MapPin,
    Briefcase,
    Clock,
    Filter,
    ChevronLeft,
    ChevronRight,
    Bookmark,
    BookmarkCheck,
    Sparkles,
    Globe,
    X,
    Upload,
    FileText,
    Check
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
    const [totalCount, setTotalCount] = useState(0);
    const [page, setPage] = useState(1);
    const [savedJobIds, setSavedJobIds] = useState<number[]>([]);
    const [appliedJobIds, setAppliedJobIds] = useState<number[]>([]);

    // Apply modal state
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [applyTargetJob, setApplyTargetJob] = useState<any>(null);
    const [coverLetter, setCoverLetter] = useState('');
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [applyLoading, setApplyLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const pageSize = 10;

    const fetchJobs = async (p = page) => {
        setLoading(true);
        try {
            const apiFilters: any = {
                role: filters.role || undefined,
                location: filters.location || undefined,
                experience: filters.experience || undefined,
                page: p,
                pageSize
            };
            // Send workMode and jobType filters
            if (filters.workMode.length > 0) apiFilters.workMode = filters.workMode.join(',');
            if (filters.jobType.length > 0) apiFilters.jobType = filters.jobType.join(',');

            const response = await jobService.getAll(apiFilters);
            setJobs(response.data);
            const total = parseInt(response.headers['x-total-count'] || response.data.length);
            setTotalCount(total);
        } catch (err) {
            console.error(err);
            notify.error('Failed to load jobs');
        } finally {
            setLoading(false);
        }
    };

    const fetchSavedJobIds = async () => {
        try {
            const res = await jobService.getSavedJobIds();
            setSavedJobIds(res.data);
        } catch { /* not logged in */ }
    };

    const fetchAppliedJobIds = async () => {
        try {
            const res = await jobService.getMyApplications();
            const appliedIds = res.data.map((app: any) => app.jobId);
            setAppliedJobIds(appliedIds);
        } catch { /* not logged in */ }
    };

    useEffect(() => {
        fetchJobs(1);
        fetchSavedJobIds();
        fetchAppliedJobIds();
    }, []);

    const handleSearch = () => {
        setPage(1);
        fetchJobs(1);
    };

    const handlePageChange = (newPage: number) => {
        setPage(newPage);
        fetchJobs(newPage);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const toggleSaveJob = async (jobId: number) => {
        const token = localStorage.getItem('token');
        if (!token) { notify.info('Please login to save jobs'); return; }
        try {
            if (savedJobIds.includes(jobId)) {
                await jobService.unsaveJob(jobId);
                setSavedJobIds(prev => prev.filter(id => id !== jobId));
                notify.success('Job removed from saved list');
            } else {
                await jobService.saveJob(jobId);
                setSavedJobIds(prev => [...prev, jobId]);
                notify.success('Job saved!');
            }
        } catch (err: any) {
            notify.error(err.response?.data || 'Failed to save job');
        }
    };

    const openApplyModal = (job: any) => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token || role !== 'Applicant') {
            notify.error('Please login as an Applicant to apply.');
            return;
        }
        setApplyTargetJob(job);
        setCoverLetter('');
        setResumeFile(null);
        setShowApplyModal(true);
    };

    const handleApply = async () => {
        if (!applyTargetJob) return;
        if (!resumeFile) {
            notify.error('Resume is mandatory. Please upload your resume.');
            return;
        }

        setApplyLoading(true);
        try {
            const formData = new FormData();
            formData.append('resume', resumeFile);
            if (coverLetter.trim()) formData.append('coverLetter', coverLetter);

            await jobService.apply(applyTargetJob.id, formData);
            notify.success('Application submitted successfully!');
            setAppliedJobIds(prev => [...prev, applyTargetJob.id]);
            setShowApplyModal(false);
            setApplyTargetJob(null);
        } catch (err: any) {
            notify.error(err.response?.data || 'Failed to submit application');
        } finally {
            setApplyLoading(false);
        }
    };

    const totalPages = Math.ceil(totalCount / pageSize);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-navy pt-24 pb-12 antialiased">
            {/* Top Search Bar */}
            <section className="relative mb-12">
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-electric/5 to-transparent pointer-events-none h-64"></div>
                <div className="max-w-7xl mx-auto px-4 relative">
                    <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-2 md:p-3 flex flex-col md:flex-row gap-2 shadow-xl">
                        <div className="flex-1 relative group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-electric transition-colors" size={20} />
                            <input
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white placeholder-slate-400 rounded-xl outline-none focus:bg-gray-100 dark:focus:bg-white/10 border border-transparent focus:border-indigo-electric/30 transition-all font-medium"
                                placeholder="Job title, skills, or keywords..."
                                type="text"
                                value={filters.role}
                                onChange={(e) => setFilters({ ...filters, role: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <div className="flex-1 relative group">
                            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-vibrant transition-colors" size={20} />
                            <input
                                className="w-full pl-12 pr-4 py-4 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-white placeholder-slate-400 rounded-xl outline-none focus:bg-gray-100 dark:focus:bg-white/10 border border-transparent focus:border-teal-vibrant/30 transition-all font-medium"
                                placeholder="City, state, or Remote..."
                                type="text"
                                value={filters.location}
                                onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                            />
                        </div>
                        <button
                            onClick={handleSearch}
                            className="bg-indigo-electric text-white px-10 py-4 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/20 flex items-center justify-center gap-2 group active:scale-95"
                        >
                            <Sparkles size={20} className="group-hover:rotate-12 transition-transform" />
                            Search
                        </button>
                    </div>
                </div>
            </section>

            <main className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Left Sidebar (Filters) */}
                    <aside className="w-full lg:w-80 flex-shrink-0">
                        <div className="sticky top-28 space-y-6">
                            <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6">
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-2 text-gray-900 dark:text-white font-bold tracking-tight">
                                        <Filter size={18} className="text-indigo-electric" />
                                        Filters
                                    </div>
                                    <button
                                        onClick={() => { setFilters({ role: '', location: '', workMode: [], experience: '', jobType: [] }); setPage(1); }}
                                        className="text-[10px] font-bold text-slate-500 hover:text-indigo-electric uppercase tracking-widest transition-colors"
                                    >
                                        Reset
                                    </button>
                                </div>

                                {/* Work Mode */}
                                <div className="space-y-4 mb-8">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Work Mode</h3>
                                    <div className="space-y-3">
                                        {['Remote', 'On-site', 'Hybrid'].map(mode => (
                                            <label key={mode} className="flex items-center justify-between cursor-pointer group">
                                                <span className="text-sm text-gray-700 dark:text-slate-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">{mode}</span>
                                                <input
                                                    className="w-5 h-5 rounded border-gray-300 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-indigo-electric focus:ring-indigo-electric/20 accent-indigo-electric"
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

                                <div className="h-px bg-gray-100 dark:bg-white/5 my-6"></div>

                                {/* Experience Level */}
                                <div className="space-y-4 mb-8">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Experience</h3>
                                    <select
                                        className="w-full bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-xl py-3 px-4 text-sm focus:border-indigo-electric/30 focus:ring-0 outline-none transition-all cursor-pointer"
                                        value={filters.experience}
                                        onChange={(e) => setFilters({ ...filters, experience: e.target.value })}
                                    >
                                        <option value="">Any Level</option>
                                        <option value="0">Entry Level (0+ yrs)</option>
                                        <option value="2">Mid Level (2+ yrs)</option>
                                        <option value="5">Senior (5+ yrs)</option>
                                        <option value="10">Lead (10+ yrs)</option>
                                    </select>
                                </div>

                                <div className="h-px bg-gray-100 dark:bg-white/5 my-6"></div>

                                {/* Job Type */}
                                <div className="space-y-4 mb-6">
                                    <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Job Type</h3>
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
                                                    : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 dark:text-slate-400 hover:border-gray-300 dark:hover:border-white/20'
                                                    }`}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleSearch}
                                    className="w-full py-3 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all"
                                >
                                    Apply Filters
                                </button>
                            </div>
                        </div>
                    </aside>

                    {/* Right Content Area (Job List) */}
                    <div className="flex-1 space-y-6">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl px-6 py-4">
                            <p className="text-sm font-medium">
                                <span className="text-slate-500">Results:</span> <span className="text-indigo-electric font-bold">{totalCount}</span> <span className="text-slate-500">jobs found</span>
                            </p>
                        </div>

                        {/* Job Card List */}
                        <div className="grid grid-cols-1 gap-4">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <div key={i} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 animate-pulse">
                                        <div className="flex gap-6">
                                            <div className="w-16 h-16 bg-gray-200 dark:bg-white/5 rounded-2xl"></div>
                                            <div className="flex-1 space-y-4">
                                                <div className="h-4 bg-gray-200 dark:bg-white/5 rounded w-1/4"></div>
                                                <div className="h-3 bg-gray-200 dark:bg-white/5 rounded w-1/3"></div>
                                                <div className="flex gap-4">
                                                    <div className="h-3 bg-gray-200 dark:bg-white/5 rounded w-20"></div>
                                                    <div className="h-3 bg-gray-200 dark:bg-white/5 rounded w-20"></div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                jobs.map((job) => {
                                    const isSaved = savedJobIds.includes(job.id);
                                    const isApplied = appliedJobIds.includes(job.id);
                                    return (
                                        <div key={job.id} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 hover:shadow-lg dark:hover:border-indigo-electric/30 dark:hover:bg-white/[0.04] transition-all group overflow-hidden">
                                            <div className="flex flex-col md:flex-row gap-6">
                                                <div className="w-16 h-16 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 rounded-2xl flex-shrink-0 flex items-center justify-center font-bold text-2xl text-gray-400 dark:text-slate-500 group-hover:text-indigo-electric group-hover:border-indigo-electric/30 transition-all shadow-xl">
                                                    {job.companyName?.charAt(0) || '?'}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <h3
                                                                onClick={() => navigate(`/jobs/${job.id}`)}
                                                                className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-indigo-electric transition-colors cursor-pointer tracking-tight hover:underline"
                                                            >
                                                                {job.title}
                                                            </h3>
                                                            <div className="flex items-center gap-2 text-slate-500 font-bold text-[10px] uppercase tracking-widest mt-1">
                                                                <Globe size={12} className="text-teal-vibrant" />
                                                                {job.companyName}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            {isApplied && (
                                                                <span className="flex items-center gap-1 px-3 py-1.5 bg-green-500/10 border border-green-500/30 rounded-xl text-[10px] font-black text-green-500 uppercase tracking-wider">
                                                                    <Check size={14} />
                                                                    Applied
                                                                </span>
                                                            )}
                                                            <button
                                                                onClick={() => toggleSaveJob(job.id)}
                                                                className={`p-2 rounded-xl transition-all ${isSaved ? 'text-amber-400 bg-amber-400/10' : 'text-slate-400 bg-gray-50 dark:bg-white/5 hover:text-indigo-electric'}`}
                                                            >
                                                                {isSaved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    <div className="flex flex-wrap gap-4 mt-6">
                                                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300 text-xs font-medium">
                                                            <MapPin size={14} className="text-indigo-electric" />
                                                            {job.location}
                                                        </div>
                                                        {job.jobType && (
                                                            <div className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300 text-xs font-medium">
                                                                <Briefcase size={14} className="text-indigo-electric" />
                                                                {job.jobType}
                                                            </div>
                                                        )}
                                                        {job.workMode && (
                                                            <div className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300 text-xs font-medium">
                                                                <Globe size={14} className="text-teal-vibrant" />
                                                                {job.workMode}
                                                            </div>
                                                        )}
                                                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-slate-300 text-xs font-medium">
                                                            <Clock size={14} className="text-indigo-electric" />
                                                            {job.yearsOfExperienceRequired ? `${job.yearsOfExperienceRequired}+ yrs exp` : 'Any experience'}
                                                        </div>
                                                    </div>

                                                    <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 pt-6 border-t border-gray-100 dark:border-white/5">
                                                        <div className="flex flex-wrap gap-2">
                                                            {(job.mandatorySkills || '').split(',').filter(Boolean).map((skill: string) => (
                                                                <span key={skill} className="px-3 py-1 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-lg text-[10px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider group-hover:border-indigo-electric/20 transition-colors">
                                                                    {skill.trim()}
                                                                </span>
                                                            ))}
                                                        </div>
                                                        <button
                                                            onClick={() => !isApplied && openApplyModal(job)}
                                                            disabled={isApplied}
                                                            className={`px-8 py-3 rounded-xl font-bold text-sm whitespace-nowrap active:scale-95 transition-all ${ isApplied
                                                                ? 'bg-green-500/10 text-green-500 border border-green-500/30 cursor-not-allowed'
                                                                : 'bg-indigo-electric text-white hover:bg-indigo-600 shadow-lg shadow-indigo-electric/20'
                                                            }`}
                                                        >
                                                            {isApplied ? 'Already Applied' : 'Apply Now'}
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}

                            {!loading && jobs.length === 0 && (
                                <div className="text-center py-24 bg-white dark:bg-white/5 border-dashed border border-gray-200 dark:border-white/10 rounded-2xl">
                                    <div className="w-16 h-16 bg-gray-100 dark:bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                        <Search size={32} className="text-slate-400" />
                                    </div>
                                    <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-2">No jobs found</h3>
                                    <p className="text-slate-500 font-medium">Try adjusting your filters or search terms.</p>
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        {totalPages > 1 && (
                            <div className="mt-12 flex items-center justify-center gap-3">
                                <button
                                    onClick={() => page > 1 && handlePageChange(page - 1)}
                                    disabled={page === 1}
                                    className="w-12 h-12 flex items-center justify-center rounded-2xl border border-gray-200 dark:border-white/10 text-slate-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft size={20} />
                                </button>
                                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => i + 1).map(p => (
                                    <button
                                        key={p}
                                        onClick={() => handlePageChange(p)}
                                        className={`w-12 h-12 flex items-center justify-center rounded-2xl font-bold transition-all ${p === page ? 'bg-indigo-electric text-white shadow-lg shadow-indigo-electric/20' : 'border border-gray-200 dark:border-white/10 text-gray-500 dark:text-slate-400 hover:bg-gray-100 dark:hover:bg-white/5'}`}
                                    >
                                        {p}
                                    </button>
                                ))}
                                <button
                                    onClick={() => page < totalPages && handlePageChange(page + 1)}
                                    disabled={page === totalPages}
                                    className="w-12 h-12 flex items-center justify-center rounded-2xl border border-gray-200 dark:border-white/10 text-slate-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-white transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                    <ChevronRight size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Apply Modal */}
            {showApplyModal && applyTargetJob && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-black text-gray-900 dark:text-white">Apply for Job</h2>
                            <button onClick={() => setShowApplyModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">
                            Applying to <strong className="text-gray-900 dark:text-white">{applyTargetJob.title}</strong> at <strong className="text-gray-900 dark:text-white">{applyTargetJob.companyName}</strong>
                        </p>

                        <div className="space-y-4">
                            {/* Resume Upload (Mandatory) */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
                                    Resume <span className="text-red-500">*</span>
                                </label>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept=".pdf,.doc,.docx"
                                    className="hidden"
                                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                                />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`w-full py-8 border-2 border-dashed rounded-xl transition-all flex flex-col items-center gap-2 ${
                                        resumeFile
                                            ? 'border-teal-vibrant/40 bg-teal-vibrant/5'
                                            : 'border-gray-300 dark:border-white/20 hover:border-indigo-electric/40 bg-gray-50 dark:bg-white/5'
                                    }`}
                                >
                                    {resumeFile ? (
                                        <>
                                            <FileText size={24} className="text-teal-vibrant" />
                                            <span className="text-sm font-bold text-teal-vibrant">{resumeFile.name}</span>
                                            <span className="text-xs text-slate-400">Click to change</span>
                                        </>
                                    ) : (
                                        <>
                                            <Upload size={24} className="text-slate-400" />
                                            <span className="text-sm font-bold text-gray-600 dark:text-slate-300">Upload Resume</span>
                                            <span className="text-xs text-slate-400">PDF, DOC, DOCX (max 5MB)</span>
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Cover Letter (Optional) */}
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Cover Letter (optional)</label>
                                <textarea
                                    rows={4}
                                    placeholder="Tell the recruiter why you're a great fit..."
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm placeholder-slate-400 resize-none"
                                    value={coverLetter}
                                    onChange={(e) => setCoverLetter(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-white/10">
                            <button
                                onClick={() => setShowApplyModal(false)}
                                className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-bold text-sm"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleApply}
                                disabled={applyLoading || !resumeFile}
                                className="px-6 py-2 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 flex items-center gap-2 disabled:opacity-50"
                            >
                                {applyLoading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    'Submit Application'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobSearch;
