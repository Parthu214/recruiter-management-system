'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Job, Application } from '@/types';

export default function RecruiterDashboard() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);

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
          const allApplications: Application[] = [];
          for (const job of jobsRes.data.jobs) {
            try {
              const appRes = await api.get<ApiResponse>(`/applications/job/${job.id}`);
              if (appRes.data.success && appRes.data.applications) {
                allApplications.push(...appRes.data.applications);
              }
            } catch (error) {
              console.error(`Failed to fetch applications for job ${job.id}:`, error);
            }
          }
          setApplications(allApplications);
        }
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const stats = {
    totalJobs: jobs.length,
    totalApplications: applications.length,
    pendingReviews: applications.filter((app) => app.status === 'Applied').length,
  };

  return (
    <DashboardLayout requiredRole="recruiter">
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Recruiter Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Manage your jobs and candidates</p>
          </div>
          <Link
            href="/recruiter/jobs/new"
            className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            ➕ Post New Job
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-indigo-100 text-sm font-medium">Total Jobs</p>
                <p className="text-4xl font-bold mt-2">{stats.totalJobs}</p>
              </div>
              <div className="text-5xl opacity-80">💼</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Total Applications</p>
                <p className="text-4xl font-bold mt-2">{stats.totalApplications}</p>
              </div>
              <div className="text-5xl opacity-80">📝</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-100 text-sm font-medium">Pending Reviews</p>
                <p className="text-4xl font-bold mt-2">{stats.pendingReviews}</p>
              </div>
              <div className="text-5xl opacity-80">⏳</div>
            </div>
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Recent Jobs</h2>
            <Link href="/recruiter/jobs" className="text-indigo-600 hover:text-indigo-700 font-semibold">
              View All →
            </Link>
          </div>
          
          {loading ? (
            <div className="py-12 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <p className="mt-2 text-gray-500">Loading...</p>
            </div>
          ) : jobs.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📋</div>
              <p className="text-gray-500 text-lg mb-2">You haven't posted any jobs yet.</p>
              <Link
                href="/recruiter/jobs/new"
                className="inline-block mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Post your first job →
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.slice(0, 5).map((job, index) => (
                <div
                  key={String(job.id)}
                  className="border-2 border-gray-100 rounded-xl p-4 hover:border-indigo-300 hover:shadow-md transition-all card-hover animate-fade-in"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <Link href={`/recruiter/jobs/${job.id}`} className="text-lg font-bold text-indigo-600 hover:text-indigo-800 transition-colors">
                        {job.title}
                      </Link>
                      <p className="text-sm text-gray-600 mt-1">
                        <span className="font-semibold">{applications.filter((app) => app.job_id === job.id).length}</span> applications
                      </p>
                    </div>
                    <span className="text-sm text-gray-500 bg-gray-50 px-3 py-1 rounded-lg">
                      {job.created_at ? new Date(job.created_at).toLocaleDateString() : '-'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
