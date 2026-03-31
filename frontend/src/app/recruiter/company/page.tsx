'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/layout/DashboardLayout';
import api from '@/lib/api';
import { ApiResponse, Company } from '@/types';
import Toast from '@/components/ui/Toast';
import ConfirmDialog from '@/components/ui/ConfirmDialog';

export default function CompanyProfilePage() {
  const router = useRouter();
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    company_name: '',
    description: '',
  });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchCompany();
  }, []);

  const fetchCompany = async () => {
    try {
      const response = await api.get<ApiResponse>('/companies/me');
      if (response.data.success) {
        if (response.data.company) {
          setCompany(response.data.company);
          setFormData({
            company_name: response.data.company.company_name || '',
            description: response.data.company.description || '',
          });
        }
      }
    } catch (error) {
      console.error('Failed to fetch company:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      if (company) {
        // Update existing
        const response = await api.put<ApiResponse>(`/companies/${company.id}`, formData);
        if (response.data.success && response.data.company) {
          setCompany(response.data.company);
          setEditing(false);
        }
      } else {
        // Create new
        const response = await api.post<ApiResponse>('/companies', formData);
        if (response.data.success && response.data.company) {
          setCompany(response.data.company);
          setEditing(false);
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to save company profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout requiredRole="recruiter">
        <p>Loading...</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout requiredRole="recruiter">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Company Profile</h1>
          {company && !editing && (
            <div className="flex gap-2">
              <button
                onClick={() => setEditing(true)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              >
                Delete Company
              </button>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {!editing && company ? (
            <div className="space-y-4">
              <div>
                <h2 className="text-sm font-medium text-gray-500">Company Name</h2>
                <p className="text-lg font-semibold">{company.company_name}</p>
              </div>
              <div>
                <h2 className="text-sm font-medium text-gray-500">Description</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{company.description || 'No description provided'}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700 mb-2">
                  Company Name *
                </label>
                <input
                  id="company_name"
                  type="text"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.company_name}
                  onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  id="description"
                  rows={6}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>

              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : company ? 'Update' : 'Create'}
                </button>
                {company && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setFormData({
                        company_name: company.company_name || '',
                        description: company.description || '',
                      });
                    }}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={showDeleteConfirm}
        title="Delete Company"
        message="Delete your company profile? All jobs and applications under this company will be permanently removed."
        confirmLabel="Delete"
        danger
        loading={deleting}
        onConfirm={async () => {
          if (!company) return;
          setDeleting(true);
          try {
            await api.delete(`/companies/${company.id}`);
            setToast({ message: 'Company deleted successfully', type: 'success' });
            setShowDeleteConfirm(false);
            setCompany(null);
            setFormData({ company_name: '', description: '' });
            router.push('/recruiter');
          } catch (err: any) {
            setToast({ message: err.response?.data?.message || 'Failed to delete', type: 'error' });
          } finally {
            setDeleting(false);
          }
        }}
        onCancel={() => setShowDeleteConfirm(false)}
      />
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </DashboardLayout>
  );
}
