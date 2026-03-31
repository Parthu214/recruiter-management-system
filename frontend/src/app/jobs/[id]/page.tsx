'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';
import { ApiResponse, Job } from '@/types';
import DashboardLayout from '@/components/layout/DashboardLayout';

export default function JobDetailPage() {
  const params = useParams();
  const jobId = params.id as string;
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (jobId) {
      fetchJob();
    }
  }, [jobId]);

  const fetchJob = async () => {
    try {
      const response = await api.get<ApiResponse>(`/jobs/${jobId}`);
      if (response.data.success && response.data.job) {
        setJob(response.data.job);
      }
    } catch (error) {
      console.error('Failed to fetch job:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <p>Loading...</p>
      </DashboardLayout>
    );
  }

  if (!job) {
    return (
      <DashboardLayout>
        <div className="text-center py-8">
          <p className="text-gray-500">Job not found.</p>
          <Link href="/jobs" className="text-indigo-600 hover:text-indigo-700 mt-4 inline-block">
            ← Back to Jobs
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/jobs" className="text-indigo-600 hover:text-indigo-700">
          ← Back to Jobs
        </Link>

        <div className="bg-white rounded-lg shadow p-8">
          <h1 className="text-4xl font-bold mb-4">{job.title}</h1>
          <p className="text-xl text-gray-600 mb-6">{job.company_name}</p>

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

          <div className="border-t pt-6">
            <Link
              href={`/jobs/${job.id}/apply`}
              className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold"
            >
              Apply for this Job
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
