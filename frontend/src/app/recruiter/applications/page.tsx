'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Application, Job } from '@/types';
import Toast from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function RecruiterApplicationsPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [interviewModal, setInterviewModal] = useState<{ app: Application } | null>(null);
  const [interviewForm, setInterviewForm] = useState({ interviewDate: '', mode: '', notes: '' });
  const [savingInterview, setSavingInterview] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<Application | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const companyRes = await api.get<ApiResponse>('/companies/me');
      if (companyRes.data.success && companyRes.data.company) {
        const companyId = companyRes.data.company.id;
        const jobsRes = await api.get<ApiResponse>(`/jobs/company/${companyId}`);
        if (jobsRes.data.success && jobsRes.data.jobs) {
          setJobs(jobsRes.data.jobs);
          if (jobsRes.data.jobs.length > 0) {
            const firstId = jobsRes.data.jobs[0].id;
            setSelectedJobId(firstId);
            fetchApplications(firstId);
          }
        }
      }
    } catch (error) {
      setToast({ message: 'Failed to load data', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchApplications = async (jobId: string | number) => {
    try {
      const response = await api.get<ApiResponse>(`/applications/job/${jobId}`);
      if (response.data.success && response.data.applications) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      setToast({ message: 'Failed to load applications', type: 'error' });
    }
  };

  const handleStatusChange = async (applicationId: string | number, status: string) => {
    try {
      await api.put(`/applications/${applicationId}/status`, { status });
      setToast({ message: 'Status updated', type: 'success' });
      if (selectedJobId) fetchApplications(selectedJobId);
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to update status', type: 'error' });
    }
  };

  const openScheduleModal = (app: Application) => {
    setInterviewModal({ app });
    setInterviewForm({ interviewDate: '', mode: 'Video Call', notes: '' });
  };

  const handleScheduleInterview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!interviewModal) return;
    setSavingInterview(true);
    try {
      await api.post('/interviews', {
        applicationId: interviewModal.app.id,
        interviewDate: interviewForm.interviewDate,
        mode: interviewForm.mode,
        notes: interviewForm.notes
      });
      setToast({ message: 'Interview scheduled', type: 'success' });
      setInterviewModal(null);
      if (selectedJobId) fetchApplications(selectedJobId);
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to schedule', type: 'error' });
    } finally {
      setSavingInterview(false);
    }
  };

  const handleCancelInterview = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      const res = await api.get(`/interviews/application/${cancelTarget.id}`);
      if (res.data.success && res.data.interview?.id) {
        await api.delete(`/interviews/${res.data.interview.id}`);
        setToast({ message: 'Interview cancelled', type: 'success' });
        setCancelTarget(null);
        if (selectedJobId) fetchApplications(selectedJobId);
      } else {
        setToast({ message: 'Interview not found', type: 'error' });
      }
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to cancel', type: 'error' });
    } finally {
      setCancelling(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      Applied: 'bg-blue-100 text-blue-800',
      Shortlisted: 'bg-yellow-100 text-yellow-800',
      Interview: 'bg-purple-100 text-purple-800',
      Selected: 'bg-green-100 text-green-800',
      Rejected: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const API_BASE = process.env.NEXT_PUBLIC_API_URL?.replace('/api', '') || 'http://localhost:5000';

  return (
    <DashboardLayout requiredRole="recruiter">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Applications</h1>

        {loading ? (
          <div className="py-12 text-gray-500 text-center">Loading...</div>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-500">You need to post jobs first.</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow p-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Job</label>
              <select
                className="w-full px-4 py-2 border border-gray-300 rounded-lg"
                value={String(selectedJobId ?? '')}
                onChange={(e) => {
                  const jobId = e.target.value;
                  setSelectedJobId(jobId);
                  fetchApplications(jobId);
                }}
              >
                {jobs.map((job) => (
                  <option key={String(job.id)} value={job.id}>
                    {job.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
              {applications.length === 0 ? (
                <div className="p-6 text-center text-gray-500">No applications for this job yet.</div>
              ) : (
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Candidate</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Applied</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {applications.map((app) => (
                      <tr key={String(app.id)}>
                        <td className="px-6 py-4">{app.candidate_name}</td>
                        <td className="px-6 py-4">{app.candidate_email}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-500">
                          {app.applied_at ? new Date(app.applied_at).toLocaleDateString() : '-'}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-wrap gap-2 items-center">
                            <select
                              className="text-sm border border-gray-300 rounded px-2 py-1"
                              value={app.status}
                              onChange={(e) => handleStatusChange(app.id, e.target.value)}
                            >
                              <option value="Applied">Applied</option>
                              <option value="Shortlisted">Shortlisted</option>
                              <option value="Interview">Interview</option>
                              <option value="Selected">Selected</option>
                              <option value="Rejected">Rejected</option>
                            </select>
                            {(app.status === 'Shortlisted' || app.status === 'Applied') && (
                              <button
                                onClick={() => openScheduleModal(app)}
                                className="text-sm px-2 py-1 bg-purple-600 text-white rounded hover:bg-purple-700"
                              >
                                Schedule Interview
                              </button>
                            )}
                            {app.status === 'Interview' && (
                              <button
                                onClick={() => setCancelTarget(app)}
                                className="text-sm px-2 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                              >
                                Cancel Interview
                              </button>
                            )}
                            {app.resume_url && (
                              <a
                                href={`${API_BASE}${app.resume_url}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm text-indigo-600 hover:text-indigo-800"
                              >
                                View Resume
                              </a>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </div>

      {/* Schedule Interview Modal */}
      {interviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => setInterviewModal(null)}>
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
            <h2 className="text-xl font-bold mb-4">Schedule Interview</h2>
            <p className="text-sm text-gray-500 mb-4">Candidate: {interviewModal.app.candidate_name}</p>
            <form onSubmit={handleScheduleInterview} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={interviewForm.interviewDate}
                  onChange={(e) => setInterviewForm({ ...interviewForm, interviewDate: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mode</label>
                <input
                  type="text"
                  value={interviewForm.mode}
                  onChange={(e) => setInterviewForm({ ...interviewForm, mode: e.target.value })}
                  placeholder="e.g. Google Meet, Zoom"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={interviewForm.notes}
                  onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <button type="button" onClick={() => setInterviewModal(null)} className="px-4 py-2 border rounded-lg hover:bg-gray-50">
                  Cancel
                </button>
                <button type="submit" disabled={savingInterview} className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50">
                  {savingInterview ? 'Saving...' : 'Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!cancelTarget}
        title="Cancel Interview"
        message={cancelTarget ? `Cancel the scheduled interview for ${cancelTarget.candidate_name}?` : ''}
        confirmLabel="Cancel Interview"
        danger
        onConfirm={handleCancelInterview}
        onCancel={() => setCancelTarget(null)}
        loading={cancelling}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </DashboardLayout>
  );
}
