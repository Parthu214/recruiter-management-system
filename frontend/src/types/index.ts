export type UserRole = 'admin' | 'recruiter' | 'candidate';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  isApproved?: boolean;
  created_at?: string;
}

export interface Company {
  id: number;
  recruiter_id: number;
  company_name: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
}

export interface Job {
  id: number;
  company_id: number;
  title: string;
  description?: string;
  location?: string;
  salary?: string;
  created_at?: string;
  updated_at?: string;
  company_name?: string;
  company_description?: string;
  recruiter_name?: string;
}

export type ApplicationStatus = 'Applied' | 'Shortlisted' | 'Interview' | 'Selected' | 'Rejected';

export interface Application {
  id: number;
  job_id: number;
  candidate_id: number;
  status: ApplicationStatus;
  resume_url?: string;
  applied_at?: string;
  updated_at?: string;
  job_title?: string;
  location?: string;
  salary?: string;
  company_name?: string;
  candidate_name?: string;
  candidate_email?: string;
}

export interface Interview {
  id: number;
  application_id: number;
  interview_date: string;
  mode?: string;
  notes?: string;
  created_at?: string;
  application_status?: ApplicationStatus;
  job_title?: string;
  company_name?: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  user?: User;
  token?: string;
  jobs?: Job[];
  job?: Job;
  applications?: Application[];
  application?: Application;
  interviews?: Interview[];
  interview?: Interview;
  company?: Company;
  users?: User[];
  stats?: {
    totalUsers: number;
    totalJobs: number;
    totalApplications: number;
    approvedRecruiters: number;
  };
}
