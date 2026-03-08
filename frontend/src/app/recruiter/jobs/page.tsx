'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Job } from '@/types';
import Toast from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function RecruiterJobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const companyRes = await api.get<ApiResponse>('/companies/me');
      if (companyRes.data.success && companyRes.data.company) {
        const companyId = companyRes.data.company.id;
        const jobsRes = await api.get<ApiResponse>(`/jobs/company/${companyId}`);
        if (jobsRes.data.success && jobsRes.data.jobs) {
          setJobs(jobsRes.data.jobs);
        }
      }
    } catch (error) {
      console.error('Failed to fetch jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/jobs/${deleteTarget.id}`);
      setToast({ message: 'Job deleted successfully', type: 'success' });
      setDeleteTarget(null);
      fetchJobs();
    } catch (err: any) {
      setToast({ message: err.response?.data?.message || 'Failed to delete job', type: 'error' });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <DashboardLayout requiredRole="recruiter">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">My Jobs</h1>
          <Link
            href="/recruiter/jobs/new"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Post New Job
          </Link>
        </div>

        {loading ? (
          <p>Loading...</p>
        ) : jobs.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-6 text-center">
            <p className="text-gray-500 mb-4">You haven't posted any jobs yet.</p>
            <Link
              href="/recruiter/jobs/new"
              className="text-indigo-600 hover:text-indigo-700"
            >
              Post your first job →
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Salary</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Posted</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="px-6 py-4">
                      <Link href={`/recruiter/jobs/${job.id}`} className="text-indigo-600 hover:text-indigo-800">
                        {job.title}
                      </Link>
                    </td>
                    <td className="px-6 py-4">{job.location || '-'}</td>
                    <td className="px-6 py-4">{job.salary || '-'}</td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {job.created_at ? new Date(job.created_at).toLocaleDateString() : '-'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex space-x-2">
                        <Link
                          href={`/recruiter/jobs/${job.id}/edit`}
                          className="text-indigo-600 hover:text-indigo-800"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(job)}
                          className="text-red-600 hover:text-red-800"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Job"
        message={deleteTarget ? `Delete "${deleteTarget.title}"? All applications will be removed.` : ''}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </DashboardLayout>
  );
}
