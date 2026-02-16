import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    MapPin,
    Briefcase,
    Clock,
    ChevronLeft,
    Bookmark,
    BookmarkCheck,
    ArrowRight,
    Building2,
    Calendar,
    Globe,
    CheckCircle2,
    Upload,
    FileText,
    X,
    Check
} from 'lucide-react';

const JobDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);
    const [isApplied, setIsApplied] = useState(false);

    // Apply modal state
    const [showApplyModal, setShowApplyModal] = useState(false);
    const [coverLetter, setCoverLetter] = useState('');
    const [resumeFile, setResumeFile] = useState<File | null>(null);
    const [applyLoading, setApplyLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchJob = async () => {
            if (!id) return;
            setLoading(true);
            try {
                const response = await jobService.getJobById(parseInt(id));
                setJob(response.data);
                // Check if job is saved
                try {
                    const savedRes = await jobService.getSavedJobIds();
                    setIsSaved(savedRes.data.includes(parseInt(id)));
                } catch { /* not logged in */ }
                // Check if job is applied
                try {
                    const appRes = await jobService.getMyApplications();
                    const appliedIds = appRes.data.map((app: any) => app.jobId);
                    setIsApplied(appliedIds.includes(parseInt(id)));
                } catch { /* not logged in */ }
            } catch (err) {
                console.error("Failed to fetch job details", err);
                notify.error('Failed to load job details');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const toggleSaveJob = async () => {
        if (!id) return;
        const token = localStorage.getItem('token');
        if (!token) { notify.info('Please login to save jobs'); return; }
        try {
            if (isSaved) {
                await jobService.unsaveJob(parseInt(id));
                setIsSaved(false);
                notify.success('Job removed from saved list');
            } else {
                await jobService.saveJob(parseInt(id));
                setIsSaved(true);
                notify.success('Job saved!');
            }
        } catch (err: any) {
            notify.error(err.response?.data || 'Failed to save job');
        }
    };

    const openApplyModal = () => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token || role !== 'Applicant') {
            notify.error('Please login as an Applicant to apply.');
            return;
        }
        setCoverLetter('');
        setResumeFile(null);
        setShowApplyModal(true);
    };

    const handleApply = async () => {
        if (!id) return;
        if (!resumeFile) {
            notify.error('Resume is mandatory. Please upload your resume.');
            return;
        }

        setApplyLoading(true);
        try {
            const formData = new FormData();
            formData.append('resume', resumeFile);
            if (coverLetter.trim()) formData.append('coverLetter', coverLetter);

            await jobService.apply(parseInt(id), formData);
            notify.success('Application submitted successfully!');
            setIsApplied(true);
            setShowApplyModal(false);
        } catch (err: any) {
            notify.error(err.response?.data || 'Failed to submit application');
        } finally {
            setApplyLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-electric border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium italic">Loading job details...</p>
                </div>
            </div>
        );
    }

    if (!job) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-navy flex flex-col items-center justify-center px-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Job Not Found</h2>
                <button onClick={() => navigate('/jobs')} className="flex items-center gap-2 text-indigo-electric font-bold hover:underline">
                    <ChevronLeft size={20} /> Back to Jobs
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-navy pt-24 pb-12 antialiased">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-8">
                    <button onClick={() => navigate('/')} className="hover:text-indigo-electric transition-colors">Home</button>
                    <ChevronLeft size={12} className="rotate-180 text-slate-400" />
                    <button onClick={() => navigate('/jobs')} className="hover:text-indigo-electric transition-colors">Jobs</button>
                    <ChevronLeft size={12} className="rotate-180 text-slate-400" />
                    <span className="text-gray-900 dark:text-white">{job.title}</span>
                </nav>

                {/* Header Section */}
                <header className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 md:p-10 mb-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-electric/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-electric/10 transition-all duration-700"></div>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                        <div className="flex items-start gap-6">
                            <div className="w-20 h-20 rounded-2xl bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/10 flex items-center justify-center font-bold text-3xl text-indigo-electric shadow-2xl">
                                {job.companyName?.charAt(0) || '?'}
                            </div>
                            <div>
                                <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white mb-3 tracking-tighter">{job.title}</h1>
                                <div className="flex flex-wrap items-center gap-y-3 gap-x-6 text-slate-500 font-bold text-[11px] uppercase tracking-widest">
                                    <div className="flex items-center gap-2 border-r border-gray-200 dark:border-white/10 pr-6">
                                        <Building2 size={16} className="text-indigo-electric" />
                                        <span>{job.companyName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 border-r border-gray-200 dark:border-white/10 pr-6">
                                        <MapPin size={16} className="text-teal-vibrant" />
                                        <span>{job.location}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={16} className="text-indigo-electric" />
                                        <span>Posted {new Date(job.postedDate || Date.now()).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-6">
                                    {job.jobType && (
                                        <span className="px-4 py-1.5 bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 text-[10px] font-black rounded-lg uppercase tracking-wider">{job.jobType}</span>
                                    )}
                                    {job.workMode && (
                                        <span className="px-4 py-1.5 bg-teal-vibrant/10 text-teal-vibrant border border-teal-vibrant/20 text-[10px] font-black rounded-lg uppercase tracking-wider">{job.workMode}</span>
                                    )}
                                    <span className="px-4 py-1.5 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-white/10 text-[10px] font-black rounded-lg uppercase tracking-wider">{job.yearsOfExperienceRequired || 0}+ yrs experience</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <button
                                onClick={toggleSaveJob}
                                className={`flex-1 md:flex-none px-6 py-4 border rounded-2xl font-bold transition-all flex items-center justify-center gap-3 active:scale-95 ${
                                    isSaved
                                        ? 'bg-amber-400/10 border-amber-400/30 text-amber-400'
                                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10'
                                }`}
                            >
                                {isSaved ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
                                {isSaved ? 'Saved' : 'Save Job'}
                            </button>
                            <button
                                onClick={() => !isApplied && openApplyModal()}
                                disabled={isApplied}
                                className={`flex-1 md:flex-none px-10 py-4 font-black rounded-2xl transition-all shadow-xl flex items-center justify-center gap-3 active:scale-95 ${ isApplied
                                    ? 'bg-green-500/10 text-green-500 border border-green-500/30 cursor-not-allowed'
                                    : 'bg-indigo-electric text-white hover:bg-indigo-600 shadow-indigo-electric/30'
                                }`}
                            >
                                {isApplied ? <Check size={20} /> : <ArrowRight size={20} />}
                                {isApplied ? 'Already Applied' : 'Apply Now'}
                            </button>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Column: Job Details */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Job Description */}
                        <section className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-8 md:p-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-electric to-teal-vibrant rounded-full"></div>
                                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest">Job Description</h2>
                            </div>
                            <div className="text-gray-600 dark:text-slate-400 leading-relaxed font-medium">
                                <p className="mb-6 whitespace-pre-wrap">{job.description}</p>
                            </div>
                        </section>

                        {/* Skills */}
                        <section className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-8 md:p-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-teal-vibrant to-indigo-electric rounded-full"></div>
                                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest">Required Skills</h2>
                            </div>
                            <div className="flex flex-wrap gap-3">
                                {(job.mandatorySkills || '').split(',').filter(Boolean).map((skill: string) => (
                                    <span key={skill} className="px-5 py-2.5 bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-300 rounded-xl text-xs font-bold uppercase tracking-widest hover:border-indigo-electric/40 hover:bg-indigo-electric/5 transition-all cursor-default">
                                        {skill.trim()}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Requirements */}
                        <section className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-8 md:p-10">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-1.5 h-8 bg-gradient-to-b from-indigo-electric to-purple-600 rounded-full"></div>
                                <h2 className="text-xl font-black text-gray-900 dark:text-white uppercase tracking-widest">Requirements</h2>
                            </div>
                            <ul className="space-y-6">
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-teal-vibrant/10 text-teal-vibrant border border-teal-vibrant/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-gray-600 dark:text-slate-300 font-medium">{job.yearsOfExperienceRequired}+ years of experience in related fields.</span>
                                </li>
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-gray-600 dark:text-slate-300 font-medium">Proficiency in the required skills listed above.</span>
                                </li>
                                <li className="flex items-start gap-4 group">
                                    <div className="p-1 rounded-lg bg-indigo-electric/10 text-indigo-electric border border-indigo-electric/20 group-hover:scale-110 transition-transform">
                                        <CheckCircle2 size={18} />
                                    </div>
                                    <span className="text-gray-600 dark:text-slate-300 font-medium">Ability to work from {job.location}{job.workMode ? ` (${job.workMode})` : ''}.</span>
                                </li>
                            </ul>
                        </section>

                        {/* Apply CTA */}
                        <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-10 flex flex-col items-center text-center gap-6">
                            <h3 className="text-2xl font-black text-gray-900 dark:text-white">Interested in this role?</h3>
                            <p className="text-slate-500 font-medium max-w-md">Submit your application to {job.companyName} and take the next step in your career.</p>
                            <button
                                onClick={() => !isApplied && openApplyModal()}
                                disabled={isApplied}
                                className={`px-12 py-4 font-bold rounded-2xl transition-all shadow-xl active:scale-95 ${ isApplied
                                    ? 'bg-green-500/10 text-green-500 border border-green-500/30 cursor-not-allowed'
                                    : 'bg-indigo-electric text-white hover:bg-indigo-600 shadow-indigo-electric/30'
                                }`}
                            >
                                {isApplied ? 'Already Applied' : 'Apply Now'}
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Sidebar */}
                    <aside className="lg:col-span-4 space-y-8">
                        {/* Company Overview */}
                        <section className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl overflow-hidden">
                            <div className="h-28 bg-gradient-to-br from-indigo-600 to-indigo-900 relative">
                                <div className="absolute -bottom-10 left-8">
                                    <div className="w-20 h-20 rounded-2xl bg-white dark:bg-slate-900 border-4 border-white dark:border-dark-navy p-4 shadow-2xl flex items-center justify-center font-black text-2xl text-indigo-electric">
                                        {job.companyName?.charAt(0) || '?'}
                                    </div>
                                </div>
                            </div>
                            <div className="p-8 pt-12">
                                <h3 className="text-xl font-black text-gray-900 dark:text-white mb-1">{job.companyName}</h3>
                                <p className="text-xs text-slate-500 mb-4">Technology Company</p>
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-slate-500">Location</span>
                                        <span className="text-gray-900 dark:text-white">{job.location}</span>
                                    </div>
                                    {job.workMode && (
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-slate-500">Work Mode</span>
                                            <span className="text-gray-900 dark:text-white">{job.workMode}</span>
                                        </div>
                                    )}
                                    {job.jobType && (
                                        <div className="flex items-center justify-between text-xs font-bold">
                                            <span className="text-slate-500">Job Type</span>
                                            <span className="text-gray-900 dark:text-white">{job.jobType}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center justify-between text-xs font-bold">
                                        <span className="text-slate-500">Experience</span>
                                        <span className="text-gray-900 dark:text-white">{job.yearsOfExperienceRequired || 0}+ years</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Location Preview */}
                        <section className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-4">
                            <h3 className="text-sm font-black text-gray-900 dark:text-white uppercase tracking-widest p-4 pb-2">Job Location</h3>
                            <div className="relative rounded-2xl overflow-hidden h-48 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-white/5">
                                <div className="absolute inset-0 bg-gradient-to-b from-indigo-electric/20 to-transparent z-10"></div>
                                <div className="absolute inset-0 flex items-center justify-center z-20">
                                    <div className="w-12 h-12 bg-indigo-electric rounded-full border-4 border-white dark:border-dark-navy flex items-center justify-center shadow-lg">
                                        <MapPin size={24} className="text-white" />
                                    </div>
                                </div>
                                <div className="absolute bottom-4 left-4 right-4 bg-white/80 dark:bg-dark-navy/80 backdrop-blur-xl p-3 rounded-xl border border-gray-200 dark:border-white/10 z-20">
                                    <p className="text-[10px] font-bold text-gray-900 dark:text-white uppercase tracking-widest leading-tight">
                                        {job.location}
                                    </p>
                                </div>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>

            {/* Apply Modal */}
            {showApplyModal && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-black text-gray-900 dark:text-white">Apply for Job</h2>
                            <button onClick={() => setShowApplyModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">
                            Applying to <strong className="text-gray-900 dark:text-white">{job.title}</strong> at <strong className="text-gray-900 dark:text-white">{job.companyName}</strong>
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
                                    Resume <span className="text-red-500">*</span>
                                </label>
                                <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setResumeFile(e.target.files?.[0] || null)} />
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className={`w-full py-8 border-2 border-dashed rounded-xl transition-all flex flex-col items-center gap-2 ${resumeFile ? 'border-teal-vibrant/40 bg-teal-vibrant/5' : 'border-gray-300 dark:border-white/20 hover:border-indigo-electric/40 bg-gray-50 dark:bg-white/5'}`}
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
                            <button onClick={() => setShowApplyModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-bold text-sm">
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

export default JobDetail;
