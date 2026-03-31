'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { isAuthenticated, getRole } from '@/lib/auth';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) {
      const role = getRole();
      if (role === 'admin') {
        router.push('/admin');
      } else if (role === 'recruiter') {
        router.push('/recruiter');
      } else {
        router.push('/dashboard');
      }
    } else {
      router.push('/login');
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">Job Hiring Management System</h1>
        <p className="text-gray-600">Loading...</p>
      </div>
    </div>
  );
}
