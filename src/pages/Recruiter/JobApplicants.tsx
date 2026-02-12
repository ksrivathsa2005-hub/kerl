import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { jobService } from '../../services/api';
import {
    Search,
    Filter,
    Mail,
    Calendar,
    FileText,
    ChevronLeft,
    ChevronRight,
    List,
    Grid,
    UserPlus,
    Briefcase,
    Clock,
    MapPin,
    Users,
    TrendingUp,
    ExternalLink,
    CheckCircle
} from 'lucide-react';

const JobApplicants: React.FC = () => {
    const { jobId } = useParams<{ jobId: string }>();
    const navigate = useNavigate();
    const [applicants, setApplicants] = useState<any[]>([]);
    const [job, setJob] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [matchFilter, setMatchFilter] = useState('all');
    const [experienceFilter, setExperienceFilter] = useState('all');

    useEffect(() => {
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
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [jobId]);

    const calculateMatchScore = (applicant: any) => {
        // Simple match score calculation based on skills and experience
        if (!job) return 0;
        let score = 50; // Base score

        if (applicant.skills && job.mandatorySkills) {
            const jobSkills = job.mandatorySkills.toLowerCase().split(',').map((s: string) => s.trim());
            const applicantSkills = applicant.skills.toLowerCase().split(',').map((s: string) => s.trim());
            const matchingSkills = jobSkills.filter((skill: string) =>
                applicantSkills.some((appSkill: string) => appSkill.includes(skill) || skill.includes(appSkill))
            );
            score += (matchingSkills.length / jobSkills.length) * 40;
        }

        if (applicant.yearsOfExperience && job.yearsOfExperienceRequired) {
            if (applicant.yearsOfExperience >= job.yearsOfExperienceRequired) {
                score += 10;
            }
        }

        return Math.min(Math.round(score), 100);
    };

    const getStatusBadge = (status: string) => {
        const badges = {
            'Applied': { label: 'NEW', className: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
            'Shortlisted': { label: 'SHORTLISTED', className: 'bg-teal-vibrant/10 text-teal-vibrant border-teal-vibrant/20' },
            'Interview Scheduled': { label: 'INTERVIEW', className: 'bg-indigo-electric/10 text-indigo-electric border-indigo-electric/20' },
            'Reviewed': { label: 'REVIEWED', className: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
            'Rejected': { label: 'REJECTED', className: 'bg-red-500/10 text-red-400 border-red-500/20' }
        };
        return badges[status as keyof typeof badges] || badges['Applied'];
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

    const filteredApplicants = applicants.filter(applicant => {
        const matchesSearch = !searchQuery ||
            applicant.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (applicant.skills && applicant.skills.toLowerCase().includes(searchQuery.toLowerCase()));

        const matchScore = calculateMatchScore(applicant);
        const matchesFilter = matchFilter === 'all' ||
            (matchFilter === 'high' && matchScore >= 90) ||
            (matchFilter === 'medium' && matchScore >= 70 && matchScore < 90) ||
            (matchFilter === 'low' && matchScore < 70);

        const matchesExperience = experienceFilter === 'all' ||
            (experienceFilter === '3+' && applicant.yearsOfExperience >= 3) ||
            (experienceFilter === '5+' && applicant.yearsOfExperience >= 5) ||
            (experienceFilter === '10+' && applicant.yearsOfExperience >= 10);

        return matchesSearch && matchesFilter && matchesExperience;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-dark-navy flex items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-teal-vibrant border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-slate-400 font-medium italic">Loading applicants...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-dark-navy pb-20 pt-6 px-4 md:px-8">
            <div className="max-w-7xl mx-auto">
                {/* Breadcrumb & Header */}
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
                        <button onClick={() => navigate('/recruiter/dashboard')} className="hover:text-indigo-electric transition-colors flex items-center gap-1">
                            <ChevronLeft size={16} />
                            Active Jobs
                        </button>
                        <ChevronRight size={14} />
                        <span className="text-slate-400">Job ID: {jobId}</span>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">{job?.title || 'Job Applicants'}</h1>
                            <div className="flex flex-wrap items-center gap-4">
                                <span className="flex items-center gap-2 px-3 py-1 bg-teal-vibrant/10 text-teal-vibrant rounded-xl text-xs font-black border border-teal-vibrant/20 uppercase tracking-wider">
                                    <div className="w-2 h-2 rounded-full bg-teal-vibrant"></div> ACTIVE
                                </span>
                                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                                    <MapPin size={16} className="text-indigo-electric" /> {job?.location || 'Remote'}
                                </span>
                                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                                    <Users size={16} className="text-teal-vibrant" /> {applicants.length} Applicants
                                </span>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <button className="px-4 py-2 glass-card border-white/10 rounded-xl hover:bg-white/5 transition-all font-bold flex items-center gap-2 text-sm">
                                <FileText size={16} /> Edit Job
                            </button>
                            <button className="px-4 py-2 bg-indigo-electric text-white rounded-xl hover:bg-indigo-600 transition-all font-bold flex items-center gap-2 text-sm shadow-lg shadow-indigo-electric/30">
                                <ExternalLink size={16} /> Share Job
                            </button>
                        </div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="glass-card border-white/5 rounded-2xl p-4 mb-8 flex flex-wrap items-center gap-4">
                    <div className="relative flex-grow min-w-[300px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            className="w-full pl-10 pr-4 py-2 bg-white/5 border border-white/10 rounded-xl focus:ring-2 focus:ring-indigo-electric text-sm text-white placeholder-slate-500 font-medium"
                            placeholder="Search by name, skills, or experience..."
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex items-center gap-3">
                        <select
                            className="bg-white/5 border border-white/10 rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-indigo-electric min-w-[160px] text-white font-medium"
                            value={matchFilter}
                            onChange={(e) => setMatchFilter(e.target.value)}
                        >
                            <option value="all">All Match Scores</option>
                            <option value="high">High (90%+)</option>
                            <option value="medium">Medium (70-90%)</option>
                            <option value="low">Low (&lt;70%)</option>
                        </select>
                        <select
                            className="bg-white/5 border border-white/10 rounded-xl text-sm px-4 py-2 focus:ring-2 focus:ring-indigo-electric min-w-[140px] text-white font-medium"
                            value={experienceFilter}
                            onChange={(e) => setExperienceFilter(e.target.value)}
                        >
                            <option value="all">Experience</option>
                            <option value="3+">3+ Years</option>
                            <option value="5+">5+ Years</option>
                            <option value="10+">10+ Years</option>
                        </select>
                        <button className="px-4 py-2 text-slate-300 hover:bg-white/5 rounded-xl transition-all flex items-center gap-2 font-bold text-sm border border-white/10">
                            <Filter size={16} /> Filters
                        </button>
                    </div>
                    <div className="ml-auto flex items-center gap-2">
                        <button className="p-2 text-indigo-electric bg-indigo-electric/10 rounded-xl border border-indigo-electric/20"><List size={20} /></button>
                        <button className="p-2 text-slate-400 hover:bg-white/5 rounded-xl border border-white/10"><Grid size={20} /></button>
                    </div>
                </div>

                {/* Applicants List */}
                <div className="space-y-4">
                    {filteredApplicants.map((applicant) => {
                        const matchScore = calculateMatchScore(applicant);
                        const statusBadge = getStatusBadge(applicant.status);
                        const skills = applicant.skills ? applicant.skills.split(',').slice(0, 3) : [];

                        return (
                            <div key={applicant.applicationId} className="glass-card border-white/5 rounded-2xl p-6 hover:bg-white/[0.04] transition-all group">
                                <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                                    <div className="flex items-start gap-4 flex-grow">
                                        <div className="relative">
                                            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-electric to-teal-vibrant flex items-center justify-center text-white font-black text-xl">
                                                {applicant.fullName.charAt(0).toUpperCase()}
                                            </div>
                                            {applicant.linkedInURL && (
                                                <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-electric border-2 border-dark-navy rounded-full"></span>
                                            )}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="font-black text-lg text-white group-hover:text-indigo-electric transition-colors">{applicant.fullName}</h3>
                                                <span className={`px-2 py-0.5 text-[10px] font-black rounded-lg border uppercase tracking-wider ${statusBadge.className}`}>
                                                    {statusBadge.label}
                                                </span>
                                            </div>
                                            <p className="text-slate-400 text-sm mb-2 font-medium">
                                                {applicant.currentJobTitle || 'Software Engineer'} @ {applicant.currentCompany || 'Tech Company'}
                                            </p>
                                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                                                <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                    <Clock size={14} className="text-teal-vibrant" /> {getTimeSince(applicant.appliedDate)}
                                                </span>
                                                <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                    <Briefcase size={14} className="text-indigo-electric" /> {applicant.yearsOfExperience || 0} Years Exp.
                                                </span>
                                                {applicant.linkedInURL && (
                                                    <span className="text-xs text-slate-500 flex items-center gap-1 font-medium">
                                                        <CheckCircle size={14} className="text-teal-vibrant" /> LinkedIn Verified
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-col items-start lg:items-center gap-2 lg:w-48">
                                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Match Score</span>
                                        <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/10">
                                            <div
                                                className="bg-gradient-to-r from-indigo-electric to-teal-vibrant h-full rounded-full transition-all"
                                                style={{ width: `${matchScore}%` }}
                                            ></div>
                                        </div>
                                        <span className="text-indigo-electric font-black">{matchScore}% Match</span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-3 lg:ml-auto">
                                        <button className="px-4 py-2 glass-card border-white/10 rounded-xl text-sm font-bold hover:bg-white/5 transition-all">
                                            View Resume
                                        </button>
                                        <button className="p-2 glass-card border-white/10 rounded-xl text-slate-400 hover:text-indigo-electric hover:bg-white/5 transition-all">
                                            <Mail size={18} />
                                        </button>
                                        <button className="px-4 py-2 bg-indigo-electric text-white rounded-xl text-sm font-bold hover:bg-indigo-600 transition-all flex items-center gap-2 shadow-lg shadow-indigo-electric/30">
                                            <Calendar size={16} /> Schedule
                                        </button>
                                    </div>
                                </div>
                                <div className="mt-4 pt-4 border-t border-white/5 flex gap-2">
                                    {skills.map((skill, idx) => (
                                        <span key={idx} className="px-3 py-1 bg-white/5 text-slate-400 text-xs rounded-lg border border-white/10 font-medium">
                                            {skill.trim()}
                                        </span>
                                    ))}
                                    {applicant.skills && applicant.skills.split(',').length > 3 && (
                                        <span className="px-3 py-1 bg-white/5 text-slate-400 text-xs rounded-lg border border-white/10 font-medium">
                                            +{applicant.skills.split(',').length - 3} Skills
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}

                    {filteredApplicants.length === 0 && (
                        <div className="text-center py-24 glass-card border-dashed border-white/10 rounded-2xl">
                            <div className="w-20 h-20 bg-white/5 text-slate-500 rounded-3xl flex items-center justify-center mx-auto mb-6">
                                <UserPlus size={36} />
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">No applicants found</h3>
                            <p className="text-slate-400 max-w-md mx-auto font-medium italic">
                                {searchQuery || matchFilter !== 'all' || experienceFilter !== 'all'
                                    ? 'Try adjusting your filters to see more results.'
                                    : 'No one has applied to this position yet. Share the job posting to attract candidates.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {filteredApplicants.length > 0 && (
                    <div className="mt-12 flex items-center justify-between">
                        <p className="text-sm text-slate-500 font-medium">
                            Showing 1 to {Math.min(filteredApplicants.length, 10)} of {filteredApplicants.length} applicants
                        </p>
                        <div className="flex items-center gap-2">
                            <button className="px-3 py-2 glass-card border-white/10 rounded-lg text-sm text-slate-400 cursor-not-allowed font-bold">
                                Previous
                            </button>
                            <button className="px-3 py-2 bg-indigo-electric text-white rounded-lg text-sm font-bold shadow-lg shadow-indigo-electric/30">
                                1
                            </button>
                            <button className="px-3 py-2 glass-card border-white/10 hover:bg-white/5 rounded-lg text-sm font-bold transition-all">
                                2
                            </button>
                            <button className="px-3 py-2 glass-card border-white/10 hover:bg-white/5 rounded-lg text-sm font-bold transition-all">
                                3
                            </button>
                            <span className="px-2 text-slate-500">...</span>
                            <button className="px-3 py-2 glass-card border-white/10 hover:bg-white/5 rounded-lg text-sm font-bold transition-all">
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default JobApplicants;
