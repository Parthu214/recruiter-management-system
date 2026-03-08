'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, getRole } from '@/lib/auth';
import Sidebar from './Sidebar';
import { UserRole } from '@/types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  requiredRole?: UserRole | UserRole[];
}

export default function DashboardLayout({ children, requiredRole }: DashboardLayoutProps) {
  const router = useRouter();

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
      return;
    }

    if (requiredRole) {
      const userRole = getRole();
      const roles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
      if (!userRole || !roles.includes(userRole as UserRole)) {
        router.push('/dashboard');
      }
    }
  }, [router, requiredRole]);

  const role = getRole() as UserRole;

  if (!isAuthenticated() || !role) {
    return null;
  }

  return (
    <div className="flex h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50">
      <Sidebar role={role} />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
