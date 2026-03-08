'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Application } from '@/types';
import Link from 'next/link';
import Toast from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function CandidateDashboard() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [withdrawTarget, setWithdrawTarget] = useState<Application | null>(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchApplications = async () => {
    try {
      const response = await api.get<ApiResponse>('/applications/me');
      if (response.data.success && response.data.applications) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const getStatusColor = (status: string) => {
    const colors: Record<string, { bg: string; text: string; icon: string }> = {
      Applied: { bg: 'bg-blue-100', text: 'text-blue-800', icon: '📋' },
      Shortlisted: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: '⭐' },
      Interview: { bg: 'bg-purple-100', text: 'text-purple-800', icon: '🎯' },
      Selected: { bg: 'bg-green-100', text: 'text-green-800', icon: '✅' },
      Rejected: { bg: 'bg-red-100', text: 'text-red-800', icon: '❌' },
    };
    return colors[status] || { bg: 'bg-gray-100', text: 'text-gray-800', icon: '📄' };
  };

  const handleWithdraw = async () => {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      await api.delete(`/applications/${withdrawTarget.id}`);
      setToast({ message: 'Application withdrawn', type: 'success' });
      setWithdrawTarget(null);
      fetchApplications();
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to withdraw', type: 'error' });
    } finally {
      setWithdrawing(false);
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(a => ['Applied', 'Shortlisted'].includes(a.status)).length,
    interviews: applications.filter(a => a.status === 'Interview').length,
    selected: applications.filter(a => a.status === 'Selected').length,
  };

  return (
    <DashboardLayout requiredRole="candidate">
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Candidate Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Track your job applications</p>
          </div>
          <Link
            href="/jobs"
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            🔍 Browse Jobs
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-lg card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Applications</p>
                <p className="text-3xl font-bold mt-1">{stats.total}</p>
              </div>
              <div className="text-4xl opacity-80">📊</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Pending</p>
                <p className="text-3xl font-bold mt-1">{stats.pending}</p>
              </div>
              <div className="text-4xl opacity-80">⏳</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-lg card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Interviews</p>
                <p className="text-3xl font-bold mt-1">{stats.interviews}</p>
              </div>
              <div className="text-4xl opacity-80">🎯</div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-6 text-white shadow-lg card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Selected</p>
                <p className="text-3xl font-bold mt-1">{stats.selected}</p>
              </div>
              <div className="text-4xl opacity-80">✅</div>
            </div>
          </div>
        </div>

        {/* Applications Table */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">My Applications</h2>
          </div>
          
          {loading ? (
            <div className="py-12 text-gray-500 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2">Loading applications...</p>
            </div>
          ) : applications.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📭</div>
              <p className="text-gray-500 text-lg mb-2">No applications yet</p>
              <p className="text-gray-400 text-sm mb-4">Start applying to jobs to see them here</p>
              <Link href="/jobs" className="inline-block px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors">
                Browse Jobs →
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Job Title</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Company</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Applied Date</th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {applications.map((app, index) => {
                    const statusStyle = getStatusColor(app.status);
                    return (
                      <tr key={String(app.id)} className="hover:bg-gray-50 transition-colors animate-fade-in" style={{ animationDelay: `${index * 0.05}s` }}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Link href={`/jobs/${app.job_id}`} className="text-indigo-600 hover:text-indigo-800 font-semibold hover:underline">
                            {app.job_title}
                          </Link>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-700">{app.company_name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-gray-600">{app.location || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 ${statusStyle.bg} ${statusStyle.text} rounded-full text-xs font-semibold`}>
                            <span>{statusStyle.icon}</span>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {app.status === 'Applied' || app.status === 'Shortlisted' ? (
                            <button
                              onClick={() => setWithdrawTarget(app)}
                              className="text-red-600 hover:text-red-800 font-medium text-sm hover:underline transition-colors"
                            >
                              Withdraw
                            </button>
                          ) : (
                            <span className="text-gray-400">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!withdrawTarget}
        title="Withdraw Application"
        message={withdrawTarget ? `Withdraw your application for "${withdrawTarget.job_title}"?` : ''}
        confirmLabel="Withdraw"
        danger
        onConfirm={handleWithdraw}
        onCancel={() => setWithdrawTarget(null)}
        loading={withdrawing}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </DashboardLayout>
  );
}
