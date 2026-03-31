'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout, getUser } from '@/lib/auth';
import { UserRole } from '@/types';

interface SidebarProps {
  role: UserRole;
}

export default function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();
  const user = getUser();

  const candidateLinks = [
    { href: '/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/jobs', label: 'Browse Jobs', icon: '💼' },
    { href: '/dashboard/applications', label: 'My Applications', icon: '📝' },
    { href: '/dashboard/interviews', label: 'Interviews', icon: '📅' },
    { href: '/dashboard/profile', label: 'Profile', icon: '👤' },
  ];

  const recruiterLinks = [
    { href: '/recruiter', label: 'Dashboard', icon: '📊' },
    { href: '/recruiter/company', label: 'Company Profile', icon: '🏢' },
    { href: '/recruiter/jobs', label: 'My Jobs', icon: '💼' },
    { href: '/recruiter/applications', label: 'Applications', icon: '📝' },
    { href: '/dashboard/profile', label: 'Profile', icon: '👤' },
  ];

  const adminLinks = [
    { href: '/admin', label: 'Dashboard', icon: '📊' },
    { href: '/admin/users', label: 'Users', icon: '👥' },
    { href: '/admin/jobs', label: 'All Jobs', icon: '💼' },
    { href: '/admin/applications', label: 'Applications', icon: '📝' },
  ];

  const links = role === 'admin' ? adminLinks : role === 'recruiter' ? recruiterLinks : candidateLinks;

  return (
    <div className="h-full w-64 bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white flex flex-col shadow-2xl">
      <div className="p-6 border-b border-slate-700/50">
        <div className="flex items-center space-x-3 mb-4">
          <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
            <span className="text-xl">💼</span>
          </div>
          <div>
            <h1 className="text-lg font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              JobHub
            </h1>
          </div>
        </div>
        <div className="pl-1">
          <p className="text-sm font-medium text-slate-200">{user?.name}</p>
          <p className="text-xs text-slate-400 capitalize mt-0.5">{role}</p>
        </div>
      </div>
      
      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-2">
          {links.map((link, index) => (
            <li key={link.href} className="animate-slide-in" style={{ animationDelay: `${index * 0.05}s` }}>
              <Link
                href={link.href}
                className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  pathname === link.href
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-500/50'
                    : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                }`}
              >
                <span className="text-lg">{link.icon}</span>
                <span className="font-medium">{link.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-slate-700/50">
        <button
          onClick={logout}
          className="w-full flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
        >
          <span className="text-lg">🚪</span>
          <span className="font-semibold">Logout</span>
        </button>
      </div>
    </div>
  );
}
