'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalJobs: 0,
    totalApplications: 0,
    approvedRecruiters: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get<ApiResponse>('/admin/stats');
      if (response.data.success && response.data.stats) {
        setStats(response.data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout requiredRole="admin">
      <div className="space-y-6 animate-fade-in">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-1">Manage your platform</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Users</p>
                <p className="text-4xl font-bold mt-2">{loading ? '...' : stats.totalUsers}</p>
              </div>
              <div className="text-5xl opacity-80">👥</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Total Jobs</p>
                <p className="text-4xl font-bold mt-2">{loading ? '...' : stats.totalJobs}</p>
              </div>
              <div className="text-5xl opacity-80">💼</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-500 to-emerald-500 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Applications</p>
                <p className="text-4xl font-bold mt-2">{loading ? '...' : stats.totalApplications}</p>
              </div>
              <div className="text-5xl opacity-80">📝</div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-500 to-red-500 rounded-2xl p-6 text-white shadow-xl card-hover">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Recruiters</p>
                <p className="text-4xl font-bold mt-2">{loading ? '...' : stats.approvedRecruiters}</p>
              </div>
              <div className="text-5xl opacity-80">✅</div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link
              href="/admin/users"
              className="group p-6 border-2 border-gray-200 rounded-xl hover:border-indigo-500 hover:shadow-lg transition-all duration-200 text-center card-hover"
            >
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">👥</div>
              <div className="font-bold text-gray-800 group-hover:text-indigo-600 transition-colors">Manage Users</div>
              <div className="text-sm text-gray-500 mt-1">View and edit all users</div>
            </Link>
            
            <Link
              href="/admin/jobs"
              className="group p-6 border-2 border-gray-200 rounded-xl hover:border-purple-500 hover:shadow-lg transition-all duration-200 text-center card-hover"
            >
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">💼</div>
              <div className="font-bold text-gray-800 group-hover:text-purple-600 transition-colors">View All Jobs</div>
              <div className="text-sm text-gray-500 mt-1">Browse all job postings</div>
            </Link>
            
            <Link
              href="/admin/applications"
              className="group p-6 border-2 border-gray-200 rounded-xl hover:border-green-500 hover:shadow-lg transition-all duration-200 text-center card-hover"
            >
              <div className="text-5xl mb-3 group-hover:scale-110 transition-transform">📝</div>
              <div className="font-bold text-gray-800 group-hover:text-green-600 transition-colors">View Applications</div>
              <div className="text-sm text-gray-500 mt-1">Monitor all applications</div>
            </Link>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
