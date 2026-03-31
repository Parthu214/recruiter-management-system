'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Job, Application } from '@/types';

export default function RecruiterJobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const jobId = params.id as string;
  const [job, setJob] = useState<Job | null>(null);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (jobId) {
      fetchData();
    }
  }, [jobId]);

  const fetchData = async () => {
    try {
      const [jobRes, appRes] = await Promise.all([
        api.get<ApiResponse>(`/jobs/${jobId}`),
        api.get<ApiResponse>(`/applications/job/${jobId}`).catch(() => ({ data: { success: false } }))
      ]);

      if (jobRes.data.success && jobRes.data.job) {
        setJob(jobRes.data.job);
      }

      if (appRes.data.success && appRes.data.applications) {
        setApplications(appRes.data.applications);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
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

  if (loading) {
    return (
      <DashboardLayout requiredRole="recruiter">
        <p>Loading...</p>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout requiredRole="recruiter">
        <div className="text-center py-8">
          <p className="text-gray-500">Job not found.</p>
          <Link href="/recruiter/jobs" className="text-indigo-600 hover:text-indigo-700 mt-4 inline-block">
            ← Back to Jobs
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout requiredRole="recruiter">
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Link href="/recruiter/jobs" className="text-indigo-600 hover:text-indigo-700">
            ← Back to Jobs
          </Link>
          <Link
            href={`/recruiter/jobs/${job.id}/edit`}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            Edit Job
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-4xl font-bold mb-4">{job.title}</h1>
          <div className="flex flex-wrap gap-4 mb-6">
            {job.location && (
              <div className="flex items-center text-gray-600">
                <span className="mr-2">📍</span>
                <span>{job.location}</span>
              </div>
            )}
            {job.salary && (
              <div className="flex items-center text-gray-600">
                <span className="mr-2">💰</span>
                <span>{job.salary}</span>
              </div>
            )}
          </div>

          <div className="mb-8">
            <h2 className="text-2xl font-semibold mb-4">Job Description</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">Applications ({applications.length})</h2>
          
          {applications.length === 0 ? (
            <p className="text-gray-500">No applications yet.</p>
          ) : (
            <div className="overflow-x-auto">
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
                    <tr key={app.id}>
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
                        <Link
                          href={`/recruiter/applications?job=${job.id}`}
                          className="text-indigo-600 hover:text-indigo-800"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
