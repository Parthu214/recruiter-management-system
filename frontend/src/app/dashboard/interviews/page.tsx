'use client';

import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Interview } from '@/types';

export default function MyInterviewsPage() {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInterviews();
  }, []);

  const fetchInterviews = async () => {
    try {
      const response = await api.get<ApiResponse>('/interviews/me');
      if (response.data.success && response.data.interviews) {
        setInterviews(response.data.interviews);
      }
    } catch (error) {
      console.error('Failed to fetch interviews:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout requiredRole="candidate">
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">My Interviews</h1>

        <div className="bg-white rounded-lg shadow p-6">
          {loading ? (
            <div className="py-8 text-gray-500 text-center">Loading...</div>
          ) : interviews.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No interviews scheduled yet.</p>
              <p className="text-sm text-gray-400 mt-2">When a recruiter schedules an interview for your application, it will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {interviews.map((interview) => (
                <div
                  key={String(interview.id)}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-lg">{interview.job_title}</h3>
                      <p className="text-gray-600">{interview.company_name}</p>
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-500">
                        <span>📅 {new Date(interview.interview_date).toLocaleString()}</span>
                        {interview.mode && <span>📍 {interview.mode}</span>}
                      </div>
                      {interview.notes && (
                        <p className="mt-2 text-sm text-gray-600 bg-gray-50 p-2 rounded">{interview.notes}</p>
                      )}
                    </div>
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                      {interview.application_status}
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
