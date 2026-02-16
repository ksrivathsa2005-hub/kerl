import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import notify from '../../utils/notify';
import { Search, Users, Briefcase, Mail } from 'lucide-react';

const AdminApplicants: React.FC = () => {
  const [applicants, setApplicants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        const res = await adminService.getApplicants();
        setApplicants(res.data);
      } catch {
        notify.error('Failed to load applicants');
      } finally {
        setLoading(false);
      }
    };
    fetchApplicants();
  }, []);

  const filtered = applicants.filter(a =>
    a.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.email?.toLowerCase().includes(searchTerm.toLowerCase())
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
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Applicants</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View all registered applicants and their job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Applicants</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{applicants.length}</p>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Applications</p>
          <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1">
            {applicants.reduce((sum: number, a: any) => sum + (a.applicationCount || 0), 0)}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
        <input
          type="text"
          placeholder="Search by name or email..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
        />
      </div>

      {/* Applicants List */}
      <div className="space-y-3">
        {filtered.map(a => (
          <div key={a.id} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
            <div
              className="flex items-center justify-between px-6 py-4 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              onClick={() => setExpandedId(expandedId === a.id ? null : a.id)}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                  <span className="text-sm font-bold text-purple-600 dark:text-purple-400">
                    {a.fullName?.[0]?.toUpperCase() || 'A'}
                  </span>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{a.fullName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{a.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                  <Briefcase size={14} />
                  <span>{a.applicationCount || 0} applications</span>
                </div>
                <span className="text-slate-400 text-xs">{a.currentJobTitle || 'Not specified'}</span>
                <svg
                  className={`w-5 h-5 text-slate-400 transition-transform ${expandedId === a.id ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {expandedId === a.id && (
              <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Contact</p>
                    <p className="text-slate-900 dark:text-white">{a.contactNumber || 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Experience</p>
                    <p className="text-slate-900 dark:text-white">{a.yearsOfExperience ? `${a.yearsOfExperience} years` : 'N/A'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Education</p>
                    <p className="text-slate-900 dark:text-white">{a.degree || 'N/A'} {a.college ? `- ${a.college}` : ''}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Skills</p>
                    <p className="text-slate-900 dark:text-white">{a.skills || 'N/A'}</p>
                  </div>
                </div>
                {a.resumeUrl && (
                  <div className="mt-3">
                    <a
                      href={`http://localhost:5024${a.resumeUrl}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      View Resume →
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500 dark:text-slate-400">
            No applicants found.
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminApplicants;
