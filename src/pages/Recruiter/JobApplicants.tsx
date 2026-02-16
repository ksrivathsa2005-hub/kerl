import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService, recruiterService } from '../../services/api';
import { notify } from '../../utils/notify';
import {
    Search,
    Mail,
    Calendar,
    FileText,
    ChevronLeft,
    ChevronRight,
    UserPlus,
    Briefcase,
    Clock,
    MapPin,
    Users,
    ExternalLink,
    CheckCircle,
    XCircle,
    ArrowRight,
    Award,
    Video,
    Link2,
    X
} from 'lucide-react';

const PIPELINE_STAGES = ['Applied', 'Shortlisted', 'Interview Scheduled', 'Hired'] as const;

const JobApplicants: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const [applicants, setApplicants] = useState<any[]>([]);
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [experienceFilter, setExperienceFilter] = useState('all');
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    // Interview scheduling modal state
    const [showInterviewModal, setShowInterviewModal] = useState(false);
    const [interviewTarget, setInterviewTarget] = useState<any>(null);
    const [interviewForm, setInterviewForm] = useState({
        interviewDate: '',
        contactEmail: '',
        interviewMode: 'Video Call',
        meetingLink: '',
        notes: ''
    });

    // Reject modal
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectTarget, setRejectTarget] = useState<any>(null);
    const [rejectReason, setRejectReason] = useState('');

    const fetchData = async () => {
        if (!jobId) return;
        setLoading(true);
        try {
            const [applicantsRes, jobsRes] = await Promise.all([
                jobService.getJobApplicants(parseInt(jobId)),
                jobService.getMyJobs()
            ]);
            setApplicants(applicantsRes.data);
            const currentJob = jobsRes.data.find((j: any) => j.id === parseInt(jobId));
            setJob(currentJob);
        } catch (err) {
            console.error('Failed to fetch applicants', err);
            notify.error('Failed to load applicants');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, [jobId]);

    const calculateMatchScore = (applicant: any) => {
        if (!job) return 0;
        let score = 50;
        if (applicant.skills && job.mandatorySkills) {
            const jobSkills = job.mandatorySkills.toLowerCase().split(',').map((s: string) => s.trim());
            const applicantSkills = applicant.skills.toLowerCase().split(',').map((s: string) => s.trim());
            const matchingSkills = jobSkills.filter((skill: string) =>
                applicantSkills.some((appSkill: string) => appSkill.includes(skill) || skill.includes(appSkill))
            );
            score += (matchingSkills.length / jobSkills.length) * 40;
        }
        if (applicant.yearsOfExperience && job.yearsOfExperienceRequired) {
            if (applicant.yearsOfExperience >= job.yearsOfExperienceRequired) score += 10;
        }
        return Math.min(Math.round(score), 100);
    };

    const getStatusBadge = (status: string) => {
        const badges: Record<string, { label: string; className: string }> = {
            'Applied': { label: 'APPLIED', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
            'Shortlisted': { label: 'SHORTLISTED', className: 'bg-teal-vibrant/10 text-teal-vibrant border-teal-vibrant/20' },
            'Interview Scheduled': { label: 'INTERVIEW', className: 'bg-indigo-electric/10 text-indigo-electric border-indigo-electric/20' },
            'Hired': { label: 'HIRED', className: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
            'Rejected': { label: 'REJECTED', className: 'bg-red-500/10 text-red-400 border-red-500/20' }
        };
        return badges[status] || badges['Applied'];
    };

    const getTimeSince = (date: string) => {
        const now = new Date();
        const applied = new Date(date);
        const diffMs = now.getTime() - applied.getTime();
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return '1 day ago';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 14) return '1 week ago';
        return `${Math.floor(diffDays / 7)} weeks ago`;
    };

    // Get next pipeline stage for an applicant
    const getNextStage = (currentStatus: string): string | null => {
        const idx = PIPELINE_STAGES.indexOf(currentStatus as any);
        if (idx === -1 || idx >= PIPELINE_STAGES.length - 1) return null;
        return PIPELINE_STAGES[idx + 1];
    };

    // Handle status advancement (Shortlist or Hire)
    const handleAdvanceStatus = async (applicant: any) => {
        const nextStage = getNextStage(applicant.status);
        if (!nextStage) return;

        // If next stage is Interview Scheduled → open interview modal
        if (nextStage === 'Interview Scheduled') {
            setInterviewTarget(applicant);
            setInterviewForm({
                interviewDate: '',
                contactEmail: applicant.email || '',
                interviewMode: 'Video Call',
                meetingLink: '',
                notes: ''
            });
            setShowInterviewModal(true);
            return;
        }

        setActionLoading(applicant.applicationId);
        try {
            await recruiterService.updateApplicationStatus(applicant.applicationId, {
                status: nextStage
            });
            notify.success(`${applicant.fullName} moved to ${nextStage}`);
            await fetchData();
        } catch (err) {
            notify.error('Failed to update status');
        } finally {
            setActionLoading(null);
        }
    };

    // Handle interview scheduling
    const handleScheduleInterview = async () => {
        if (!interviewTarget) return;
        if (!interviewForm.interviewDate || !interviewForm.contactEmail) {
            notify.error('Please fill in date and email');
            return;
        }

        setActionLoading(interviewTarget.applicationId);
        try {
            await recruiterService.scheduleInterview(interviewTarget.applicationId, {
                interviewDate: interviewForm.interviewDate,
                contactEmail: interviewForm.contactEmail,
                interviewMode: interviewForm.interviewMode,
                meetingLink: interviewForm.meetingLink,
                notes: interviewForm.notes
            });
            notify.success(`Interview scheduled for ${interviewTarget.fullName}`);
            setShowInterviewModal(false);
            setInterviewTarget(null);
            await fetchData();
        } catch (err) {
            notify.error('Failed to schedule interview');
        } finally {
            setActionLoading(null);
        }
    };

    // Handle rejection
    const handleReject = async () => {
        if (!rejectTarget) return;
        setActionLoading(rejectTarget.applicationId);
        try {
            await recruiterService.updateApplicationStatus(rejectTarget.applicationId, {
                status: 'Rejected',
                reason: rejectReason || undefined
            });
            notify.success(`${rejectTarget.fullName} has been rejected`);
            setShowRejectModal(false);
            setRejectTarget(null);
            setRejectReason('');
            await fetchData();
        } catch (err) {
            notify.error('Failed to reject applicant');
        } finally {
            setActionLoading(null);
        }
    };

    // Open reject modal
    const openRejectModal = (applicant: any) => {
        setRejectTarget(applicant);
        setRejectReason('');
        setShowRejectModal(true);
    };

    // Pipeline summary counts
    const pipelineCounts = PIPELINE_STAGES.reduce((acc, stage) => {
        acc[stage] = applicants.filter(a => a.status === stage).length;
        return acc;
    }, {} as Record<string, number>);
    const rejectedCount = applicants.filter(a => a.status === 'Rejected').length;

    const filteredApplicants = applicants.filter(applicant => {
        const matchesSearch = !searchQuery ||
            applicant.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (applicant.skills && applicant.skills.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchesStatus = statusFilter === 'all' || applicant.status === statusFilter;

        const matchesExperience = experienceFilter === 'all' ||
            (experienceFilter === '3+' && applicant.yearsOfExperience >= 3) ||
            (experienceFilter === '5+' && applicant.yearsOfExperience >= 5) ||
            (experienceFilter === '10+' && applicant.yearsOfExperience >= 10);

        return matchesSearch && matchesStatus && matchesExperience;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 dark:bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-teal-vibrant border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-500 dark:text-slate-400 font-medium italic">Loading applicants...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-dark-navy pb-20 pt-6 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Breadcrumb & Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                        <button onClick={() => navigate('/recruiter/dashboard')} className="hover:text-indigo-electric transition-colors flex items-center gap-1">
                            <ChevronLeft size={16} /> Active Jobs
                        </button>
                        <ChevronRight size={14} />
                        <span className="text-slate-400">Job ID: {jobId}</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-gray-900 dark:text-white mb-2 tracking-tight">{job?.title || 'Job Applicants'}</h1>
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="flex items-center gap-2 px-3 py-1 bg-teal-vibrant/10 text-teal-vibrant rounded-xl text-xs font-black border border-teal-vibrant/20 uppercase tracking-wider">
                                    <div className="w-2 h-2 rounded-full bg-teal-vibrant"></div> ACTIVE
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                    <MapPin size={16} className="text-indigo-electric" /> {job?.location || 'Remote'}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1.5 font-medium">
                                    <Users size={16} className="text-teal-vibrant" /> {applicants.length} Applicants
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Pipeline Visualization */}
                <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 mb-8">
                    <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em] mb-4">Application Pipeline</h3>
                    <div className="flex flex-wrap items-center gap-2">
                        {PIPELINE_STAGES.map((stage, idx) => (
                            <React.Fragment key={stage}>
                                <button
                                    onClick={() => setStatusFilter(statusFilter === stage ? 'all' : stage)}
                                    className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                                        statusFilter === stage
                                            ? 'bg-indigo-electric/10 border-indigo-electric/30 text-indigo-electric'
                                            : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <span className="text-2xl font-black">{pipelineCounts[stage]}</span>
                                    <span className="text-xs font-bold">{stage}</span>
                                </button>
                                {idx < PIPELINE_STAGES.length - 1 && (
                                    <ArrowRight size={16} className="text-slate-400 flex-shrink-0" />
                                )}
                            </React.Fragment>
                        ))}
                        <div className="ml-4 pl-4 border-l border-gray-200 dark:border-white/10">
                            <button
                                onClick={() => setStatusFilter(statusFilter === 'Rejected' ? 'all' : 'Rejected')}
                                className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all cursor-pointer ${
                                    statusFilter === 'Rejected'
                                        ? 'bg-red-500/10 border-red-500/30 text-red-500'
                                        : 'bg-gray-50 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-white/10'
                                }`}
                            >
                                <span className="text-2xl font-black">{rejectedCount}</span>
                                <span className="text-xs font-bold">Rejected</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-4 mb-8 flex flex-wrap items-center gap-4">
                    <div className="relative flex-grow min-w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-electric text-sm text-gray-900 dark:text-white placeholder-slate-500 font-medium"
                            placeholder="Search by name, skills..."
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <select
                        className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-indigo-electric min-w-[160px] text-gray-900 dark:text-white font-medium"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        {PIPELINE_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
                        <option value="Rejected">Rejected</option>
                    </select>
                    <select
                        className="bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-indigo-electric min-w-[140px] text-gray-900 dark:text-white font-medium"
                        value={experienceFilter}
                        onChange={(e) => setExperienceFilter(e.target.value)}
                    >
                        <option value="all">Experience</option>
                        <option value="3+">3+ Years</option>
                        <option value="5+">5+ Years</option>
                        <option value="10+">10+ Years</option>
                    </select>
                </div>

                {/* Applicants List */}
                <div className="space-y-4">
                    {filteredApplicants.map((applicant) => {
                        const matchScore = calculateMatchScore(applicant);
                        const statusBadge = getStatusBadge(applicant.status);
                        const skills = applicant.skills ? applicant.skills.split(',').slice(0, 3) : [];
                        const nextStage = getNextStage(applicant.status);
                        const isRejected = applicant.status === 'Rejected';
                        const isHired = applicant.status === 'Hired';
                        const isActioning = actionLoading === applicant.applicationId;

                        return (
                            <div key={applicant.applicationId} className="bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-2xl p-6 hover:shadow-lg dark:hover:bg-white/[0.04] transition-all group">
                                <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                    {/* Applicant Info */}
                                    <div className="flex items-start gap-4 flex-grow">
                                        <div className="relative">
                                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-electric to-teal-vibrant flex items-center justify-center text-white font-black text-xl">
                                                {applicant.fullName.charAt(0).toUpperCase()}
                                            </div>
                                            {applicant.linkedInURL && (
                                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-electric border-2 border-white dark:border-dark-navy rounded-full"></span>
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                                <h3 className="font-black text-lg text-gray-900 dark:text-white group-hover:text-indigo-electric transition-colors">{applicant.fullName}</h3>
                                                <span className={`px-2 py-0.5 text-[10px] font-black rounded-lg border uppercase tracking-wider ${statusBadge.className}`}>
                                                    {statusBadge.label}
                                                </span>
                                            </div>
                                            <p className="text-slate-500 dark:text-slate-400 text-sm mb-2 font-medium">
                                                {applicant.currentJobTitle || 'Not specified'} {applicant.currentCompany ? `@ ${applicant.currentCompany}` : ''}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                    <Clock size={14} className="text-teal-vibrant" /> {getTimeSince(applicant.appliedDate)}
                                                </span>
                                                <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                    <Briefcase size={14} className="text-indigo-electric" /> {applicant.yearsOfExperience || 0} Years Exp.
                                                </span>
                                                {applicant.linkedInURL && (
                                                    <a href={applicant.linkedInURL} target="_blank" rel="noreferrer" className="text-xs text-indigo-electric flex items-center gap-1 font-medium hover:underline">
                                                        <CheckCircle size={14} /> LinkedIn
                                                    </a>
                                                )}
                                                {applicant.email && (
                                                    <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                        <Mail size={14} /> {applicant.email}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Match Score */}
                                    <div className="flex flex-col items-start lg:items-center gap-2 lg:w-40">
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Match</span>
                                        <div className="w-full bg-gray-100 dark:bg-white/5 h-2 rounded-full overflow-hidden border border-gray-200 dark:border-white/10">
                                            <div className="bg-gradient-to-r from-indigo-electric to-teal-vibrant h-full rounded-full transition-all" style={{ width: `${matchScore}%` }}></div>
                                        </div>
                                        <span className="text-indigo-electric font-black text-sm">{matchScore}%</span>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap items-center gap-2 lg:ml-auto">
                                        {/* View Resume */}
                                        <button
                                            onClick={() => {
                                                const resumeUrl = applicant.applicationResumeUrl || applicant.resumeUrl;
                                                if (resumeUrl) {
                                                    const fullUrl = resumeUrl.startsWith('http') ? resumeUrl : `http://localhost:5024${resumeUrl}`;
                                                    window.open(fullUrl, '_blank');
                                                } else {
                                                    notify.info('No resume uploaded');
                                                }
                                            }}
                                            className="px-3 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-sm font-bold hover:bg-gray-100 dark:hover:bg-white/10 transition-all flex items-center gap-1.5 text-gray-700 dark:text-slate-300"
                                        >
                                            <FileText size={15} /> Resume
                                        </button>

                                        {/* Mail */}
                                        {applicant.email && (
                                            <a
                                                href={`mailto:${applicant.email}`}
                                                className="p-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-slate-500 hover:text-indigo-electric hover:bg-gray-100 dark:hover:bg-white/10 transition-all"
                                            >
                                                <Mail size={18} />
                                            </a>
                                        )}

                                        {/* Advance to next stage */}
                                        {nextStage && !isRejected && (
                                            <button
                                                onClick={() => handleAdvanceStatus(applicant)}
                                                disabled={isActioning}
                                                className="px-3 py-2 bg-indigo-electric text-white rounded-xl text-sm font-bold hover:bg-indigo-600 transition-all flex items-center gap-1.5 shadow-lg shadow-indigo-electric/30 disabled:opacity-50"
                                            >
                                                {isActioning ? (
                                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                                ) : nextStage === 'Shortlisted' ? (
                                                    <><Award size={15} /> Shortlist</>
                                                ) : nextStage === 'Interview Scheduled' ? (
                                                    <><Calendar size={15} /> Schedule Interview</>
                                                ) : nextStage === 'Hired' ? (
                                                    <><CheckCircle size={15} /> Hire</>
                                                ) : (
                                                    <><ArrowRight size={15} /> {nextStage}</>
                                                )}
                                            </button>
                                        )}

                                        {/* Hired badge */}
                                        {isHired && (
                                            <span className="px-3 py-2 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded-xl text-sm font-bold flex items-center gap-1.5">
                                                <CheckCircle size={15} /> Hired
                                            </span>
                                        )}

                                        {/* Reject button - always available unless already rejected or hired */}
                                        {!isRejected && !isHired && (
                                            <button
                                                onClick={() => openRejectModal(applicant)}
                                                disabled={isActioning}
                                                className="px-3 py-2 bg-red-500/10 text-red-500 border border-red-500/20 rounded-xl text-sm font-bold hover:bg-red-500/20 transition-all flex items-center gap-1.5 disabled:opacity-50"
                                            >
                                                <XCircle size={15} /> Reject
                                            </button>
                                        )}

                                        {/* Rejected badge */}
                                        {isRejected && (
                                            <span className="px-3 py-2 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl text-sm font-bold flex items-center gap-1.5">
                                                <XCircle size={15} /> Rejected
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Skills & Cover Letter */}
                                <div className="mt-4 pt-4 border-t border-gray-100 dark:border-white/5 flex flex-wrap gap-2">
                                    {skills.map((skill: string, idx: number) => (
                                        <span key={idx} className="px-3 py-1 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-slate-400 text-xs rounded-lg border border-gray-200 dark:border-white/10 font-medium">
                                            {skill.trim()}
                                        </span>
                                    ))}
                                    {applicant.skills && applicant.skills.split(',').length > 3 && (
                                        <span className="px-3 py-1 bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-slate-400 text-xs rounded-lg border border-gray-200 dark:border-white/10 font-medium">
                                            +{applicant.skills.split(',').length - 3} more
                                        </span>
                                    )}
                                    {applicant.coverLetter && (
                                        <span className="ml-auto text-xs text-indigo-electric font-medium flex items-center gap-1">
                                            <FileText size={12} /> Cover letter attached
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {filteredApplicants.length === 0 && (
                        <div className="text-center py-24 bg-white dark:bg-white/5 border-dashed border border-gray-200 dark:border-white/10 rounded-2xl">
                            <div className="w-20 h-20 bg-gray-100 dark:bg-white/5 text-slate-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <UserPlus size={36} />
                            </div>
                            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">No applicants found</h3>
                            <p className="text-slate-500 dark:text-slate-400 max-w-md mx-auto font-medium italic">
                                {searchQuery || statusFilter !== 'all' || experienceFilter !== 'all'
                                    ? 'Try adjusting your filters to see more results.'
                                    : 'No one has applied to this position yet.'}
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Interview Scheduling Modal */}
            {showInterviewModal && interviewTarget && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-black text-gray-900 dark:text-white">Schedule Interview</h2>
                            <button onClick={() => setShowInterviewModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-all">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                            Scheduling interview for <strong className="text-gray-900 dark:text-white">{interviewTarget.fullName}</strong>
                        </p>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Interview Date & Time *</label>
                                <input
                                    type="datetime-local"
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm"
                                    value={interviewForm.interviewDate}
                                    onChange={(e) => setInterviewForm({ ...interviewForm, interviewDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Contact Email *</label>
                                <input
                                    type="email"
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm"
                                    value={interviewForm.contactEmail}
                                    onChange={(e) => setInterviewForm({ ...interviewForm, contactEmail: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Interview Mode</label>
                                <select
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm"
                                    value={interviewForm.interviewMode}
                                    onChange={(e) => setInterviewForm({ ...interviewForm, interviewMode: e.target.value })}
                                >
                                    <option value="Video Call">Video Call</option>
                                    <option value="Phone">Phone</option>
                                    <option value="In-Person">In-Person</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">
                                    <span className="flex items-center gap-1"><Link2 size={14} /> Meeting Link</span>
                                </label>
                                <input
                                    type="url"
                                    placeholder="https://meet.google.com/..."
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm placeholder-slate-400"
                                    value={interviewForm.meetingLink}
                                    onChange={(e) => setInterviewForm({ ...interviewForm, meetingLink: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Notes</label>
                                <textarea
                                    rows={3}
                                    placeholder="Any additional notes for the candidate..."
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm placeholder-slate-400 resize-none"
                                    value={interviewForm.notes}
                                    onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-white/10">
                            <button
                                onClick={() => setShowInterviewModal(false)}
                                className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-bold text-sm transition-all"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleScheduleInterview}
                                disabled={actionLoading !== null}
                                className="px-6 py-2 bg-indigo-electric text-white rounded-xl font-bold text-sm hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-electric/30 flex items-center gap-2 disabled:opacity-50"
                            >
                                {actionLoading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <><Video size={16} /> Schedule & Send Email</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Modal */}
            {showRejectModal && rejectTarget && (
                <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 rounded-2xl w-full max-w-md p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-black text-gray-900 dark:text-white">Reject Applicant</h2>
                            <button onClick={() => setShowRejectModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
                            Are you sure you want to reject <strong className="text-gray-900 dark:text-white">{rejectTarget.fullName}</strong>? An email notification will be sent.
                        </p>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-slate-300 mb-1">Reason (optional)</label>
                            <textarea
                                rows={3}
                                placeholder="Provide a reason for rejection..."
                                className="w-full px-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-xl text-gray-900 dark:text-white text-sm placeholder-slate-400 resize-none"
                                value={rejectReason}
                                onChange={(e) => setRejectReason(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-gray-100 dark:border-white/10">
                            <button onClick={() => setShowRejectModal(false)} className="px-4 py-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10 rounded-xl font-bold text-sm">
                                Cancel
                            </button>
                            <button
                                onClick={handleReject}
                                disabled={actionLoading !== null}
                                className="px-6 py-2 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {actionLoading ? (
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                    <><XCircle size={16} /> Reject & Send Email</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JobApplicants;
