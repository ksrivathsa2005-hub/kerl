import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import notify from '../../utils/notify';
import {
  Building2,
  Users,
  Briefcase,
  TrendingUp,
  FileText,
  UserPlus,
  ShieldCheck,
  RefreshCcw,
  Shield,
  CheckCircle,
  Clock
} from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>(null);
  const [recruiters, setRecruiters] = useState<any[]>([]);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [activityCount, setActivityCount] = useState(5);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, recRes, activityRes] = await Promise.all([
        adminService.getStats(),
        adminService.getRecruiters(),
        adminService.getRecentActivity(activityCount),
      ]);
      setStats(statsRes.data);
      setRecruiters(recRes.data);
      setRecentActivity(activityRes.data || []);
    } catch {
      notify.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [activityCount]);

  const handleApprove = async (id: number) => {
    try {
      await adminService.activateRecruiter(id);
      notify.success('Recruiter approved successfully');
      fetchData();
    } catch {
      notify.error('Failed to approve recruiter');
    }
  };

  const handleReject = async (id: number) => {
    try {
      await adminService.suspendRecruiter(id);
      notify.success('Recruiter rejected');
      fetchData();
    } catch {
      notify.error('Failed to reject recruiter');
    }
  };

  const loadMore = () => setActivityCount(prev => prev + 5);

  const getActivityIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'application': return { icon: UserPlus, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-100 dark:bg-indigo-900/30' };
      case 'verification': return { icon: ShieldCheck, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/30' };
      case 'jobposting': return { icon: Briefcase, color: 'text-green-600 dark:text-green-400', bg: 'bg-green-100 dark:bg-green-900/30' };
      default: return { icon: RefreshCcw, color: 'text-slate-500 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800' };
    }
  };

  const timeAgo = (date: string) => {
    if (!date) return '';
    const now = new Date();
    const d = new Date(date);
    const diff = Math.floor((now.getTime() - d.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} hours ago`;
    return `${Math.floor(diff / 86400)} days ago`;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[60vh]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const pendingRecruiters = recruiters.filter(r => !r.isActive);

  return (
    <div className="p-8 space-y-8">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Platform overview and key metrics</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg flex items-center justify-center">
              <Building2 size={20} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <span className="text-xs font-medium text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full">
              {stats?.activeRecruiters || 0} active
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Recruiters</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.totalRecruiters || 0}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center">
              <Users size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Applicants</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.totalApplicants || 0}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
              <Briefcase size={20} className="text-amber-600 dark:text-amber-400" />
            </div>
            {(stats?.pendingJobApprovals || 0) > 0 && (
              <span className="text-xs font-medium text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 px-2 py-0.5 rounded-full">
                {stats?.pendingJobApprovals} pending
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Total Jobs</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.totalJobs || 0}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center">
              <ShieldCheck size={20} className="text-red-600 dark:text-red-400" />
            </div>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Pending Verifications</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-0.5">{stats?.pendingVerifications || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Verifications Table */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Pending Verifications</h2>
            <button
              onClick={() => navigate('/admin/verifications')}
              className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
            >
              View All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/50">
                <tr>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Company</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Email</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingRecruiters.slice(0, 5).map(r => (
                  <tr key={r.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                            {r.companyName?.[0]?.toUpperCase() || 'R'}
                          </span>
                        </div>
                        <span className="text-sm font-medium text-slate-900 dark:text-white">{r.companyName}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-sm text-slate-500 dark:text-slate-400">{r.officialEmail}</td>
                    <td className="px-6 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleApprove(r.id)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(r.id)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {pendingRecruiters.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                      No pending verifications.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
          </div>
          <div className="p-4 flex-1 space-y-4 overflow-y-auto max-h-[400px]">
            {recentActivity.length > 0 ? recentActivity.map((a: any, i: number) => {
              const { icon: Icon, color, bg } = getActivityIcon(a.type);
              return (
                <div key={i} className="flex gap-3">
                  <div className={`w-8 h-8 rounded-full ${bg} flex items-center justify-center shrink-0`}>
                    <Icon size={14} className={color} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      <span className="font-medium text-slate-900 dark:text-white">{a.title}</span>
                      {a.description && <span className="text-slate-500 dark:text-slate-400"> — {a.description}</span>}
                    </p>
                    <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{timeAgo(a.timestamp)}</p>
                  </div>
                </div>
              );
            }) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">No recent activity.</p>
            )}
          </div>
          <div className="p-3 border-t border-slate-100 dark:border-slate-800">
            <button
              onClick={loadMore}
              className="w-full py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
            >
              Load More
            </button>
          </div>
        </div>
      </div>

      {/* Platform Health */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 text-white">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/10 rounded-xl">
            <Shield size={24} />
          </div>
          <div>
            <h4 className="font-semibold">Platform Health: Excellent</h4>
            <p className="text-sm text-indigo-100">All systems operational. {stats?.totalApplications || 0} total applications processed.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
