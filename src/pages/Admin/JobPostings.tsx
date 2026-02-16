import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import notify from '../../utils/notify';
import { Search, CheckCircle, XCircle, Clock, Briefcase, AlertCircle } from 'lucide-react';

const AdminJobPostings: React.FC = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');
  const [searchTerm, setSearchTerm] = useState('');
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const fetchJobs = async () => {
    try {
      const res = await adminService.getJobs();
      setJobs(res.data);
    } catch {
      notify.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, []);

  const handleApprove = async (id: number) => {
    try {
      await adminService.approveJob(id);
      notify.success('Job approved successfully');
      fetchJobs();
    } catch {
      notify.error('Failed to approve job');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminService.rejectJob(id, rejectReason || 'Does not meet platform guidelines');
      notify.success('Job rejected');
      setRejectingId(null);
      setRejectReason('');
      fetchJobs();
    } catch {
      notify.error('Failed to reject job');
    }
  };

  const pendingJobs = jobs.filter(j => !j.isApproved);
  const allJobs = jobs;

  const displayJobs = (activeTab === 'pending' ? pendingJobs : allJobs).filter(j =>
    j.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    j.recruiterCompany?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Job Postings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review and manage job listings on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Jobs</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{jobs.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending Approval</p>
          <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{pendingJobs.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Approved</p>
          <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{jobs.filter(j => j.isApproved).length}</p>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('pending')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'pending'
                ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            Pending ({pendingJobs.length})
          </button>
          <button
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === 'all'
                ? 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            All Jobs ({allJobs.length})
          </button>
        </div>
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            type="text"
            placeholder="Search by title or company..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
          />
        </div>
      </div>

      {/* Jobs Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 dark:bg-slate-800/50">
            <tr>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Job Title</th>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Recruiter</th>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Location</th>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Applicants</th>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {displayJobs.map(j => (
              <tr key={j.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{j.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Exp: {j.yearsOfExperienceRequired}+ yrs</p>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{j.recruiterCompany || 'Unknown'}</td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{j.location}</td>
                <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{j.applicationCount || 0}</td>
                <td className="px-6 py-4">
                  {j.isApproved ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400">
                      <CheckCircle size={12} /> Approved
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400">
                      <Clock size={12} /> Pending
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                  {!j.isApproved ? (
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleApprove(j.id)}
                        className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                      >
                        Approve
                      </button>
                      {rejectingId === j.id ? (
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Reason..."
                            value={rejectReason}
                            onChange={e => setRejectReason(e.target.value)}
                            className="px-2 py-1 text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-white w-32"
                          />
                          <button
                            onClick={() => handleReject(j.id)}
                            className="px-2 py-1 text-xs font-medium rounded bg-red-600 text-white"
                          >
                            Confirm
                          </button>
                          <button
                            onClick={() => { setRejectingId(null); setRejectReason(''); }}
                            className="px-2 py-1 text-xs font-medium rounded text-slate-500 hover:text-slate-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setRejectingId(j.id)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  ) : (
                    <span className="text-xs text-slate-400">—</span>
                  )}
                </td>
              </tr>
            ))}
            {displayJobs.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 dark:text-slate-400">
                  {activeTab === 'pending' ? 'No pending jobs to review.' : 'No jobs found.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminJobPostings;
