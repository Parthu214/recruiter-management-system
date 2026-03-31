import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../src/models/User.js';
import Company from '../src/models/Company.js';
import Job from '../src/models/Job.js';
import Application from '../src/models/Application.js';
import Interview from '../src/models/Interview.js';

dotenv.config({ path: './.env' });

const DEMO_PASSWORD = 'demo123'; // Same password for all demo users

const seed = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL);
    console.log('✅ Connected to MongoDB\n');

    // Clear existing data (optional - comment out to keep existing data)
    console.log('Clearing existing demo data...');
    await Interview.deleteMany({});
    await Application.deleteMany({});
    await Job.deleteMany({});
    await Company.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared.\n');

    // 1. Create Users
    console.log('Creating users...');
    const admin = await User.create({
      name: 'Admin Demo',
      email: 'admin@demo.com',
      password: DEMO_PASSWORD,
      role: 'admin',
      is_approved: true
    });

    const recruiter1 = await User.create({
      name: 'Sarah Johnson',
      email: 'sarah@techcorp.com',
      password: DEMO_PASSWORD,
      role: 'recruiter',
      is_approved: true
    });

    const recruiter2 = await User.create({
      name: 'Mike Chen',
      email: 'mike@innovate.io',
      password: DEMO_PASSWORD,
      role: 'recruiter',
      is_approved: true
    });

    const candidate1 = await User.create({
      name: 'Alex Thompson',
      email: 'alex@email.com',
      password: DEMO_PASSWORD,
      role: 'candidate',
      is_approved: true
    });

    const candidate2 = await User.create({
      name: 'Emma Wilson',
      email: 'emma@email.com',
      password: DEMO_PASSWORD,
      role: 'candidate',
      is_approved: true
    });

    const candidate3 = await User.create({
      name: 'James Brown',
      email: 'james@email.com',
      password: DEMO_PASSWORD,
      role: 'candidate',
      is_approved: true
    });

    console.log('  ✓ Admin, 2 Recruiters, 3 Candidates created.\n');

    // 2. Create Companies
    console.log('Creating companies...');
    const company1 = await Company.create({
      recruiter_id: recruiter1._id,
      company_name: 'TechCorp Solutions',
      description: 'Leading software company building cloud and AI products. We value innovation and teamwork.'
    });

    const company2 = await Company.create({
      recruiter_id: recruiter2._id,
      company_name: 'Innovate Labs',
      description: 'Startup focused on fintech and mobile apps. Remote-first culture.'
    });

    console.log('  ✓ 2 Companies created.\n');

    // 3. Create Jobs
    console.log('Creating jobs...');
    const jobs = await Job.insertMany([
      {
        company_id: company1._id,
        title: 'Senior Full Stack Developer',
        description: 'We are looking for an experienced Full Stack Developer to build and maintain our web applications. You will work with React, Node.js, and cloud services. 3+ years experience required.',
        location: 'Remote',
        salary: '$80k - $120k'
      },
      {
        company_id: company1._id,
        title: 'Frontend Developer (React)',
        description: 'Join our frontend team to create beautiful and performant user interfaces. Strong React and TypeScript skills required. 1-3 years experience.',
        location: 'New York, NY',
        salary: '$70k - $95k'
      },
      {
        company_id: company1._id,
        title: 'DevOps Engineer',
        description: 'Manage CI/CD pipelines, Kubernetes, and cloud infrastructure. Experience with AWS or GCP preferred.',
        location: 'San Francisco, CA',
        salary: '$90k - $130k'
      },
      {
        company_id: company2._id,
        title: 'Junior Software Developer',
        description: 'Great opportunity for recent graduates. You will work on real projects with mentorship. Knowledge of JavaScript/TypeScript and any backend framework is a plus.',
        location: 'Remote',
        salary: '$50k - $65k'
      },
      {
        company_id: company2._id,
        title: 'Product Manager',
        description: 'Drive product strategy and work with engineering and design. 2+ years in product management. Technical background preferred.',
        location: 'Austin, TX',
        salary: '$85k - $110k'
      },
      {
        company_id: company2._id,
        title: 'UI/UX Designer',
        description: 'Design user flows and interfaces for our mobile and web apps. Proficiency in Figma and user research required.',
        location: 'Remote',
        salary: '$65k - $85k'
      }
    ]);

    console.log(`  ✓ ${jobs.length} Jobs created.\n`);

    // 4. Create Applications (candidates apply to jobs)
    console.log('Creating applications...');
    const applications = await Application.insertMany([
      { job_id: jobs[0]._id, candidate_id: candidate1._id, status: 'Shortlisted', resume_url: '/uploads/demo-resume-1.pdf' },
      { job_id: jobs[0]._id, candidate_id: candidate2._id, status: 'Applied', resume_url: '/uploads/demo-resume-2.pdf' },
      { job_id: jobs[0]._id, candidate_id: candidate3._id, status: 'Rejected', resume_url: '/uploads/demo-resume-3.pdf' },
      { job_id: jobs[1]._id, candidate_id: candidate1._id, status: 'Interview', resume_url: '/uploads/demo-resume-1.pdf' },
      { job_id: jobs[1]._id, candidate_id: candidate2._id, status: 'Applied', resume_url: '/uploads/demo-resume-2.pdf' },
      { job_id: jobs[2]._id, candidate_id: candidate3._id, status: 'Selected', resume_url: '/uploads/demo-resume-3.pdf' },
      { job_id: jobs[3]._id, candidate_id: candidate1._id, status: 'Applied', resume_url: '/uploads/demo-resume-1.pdf' },
      { job_id: jobs[3]._id, candidate_id: candidate2._id, status: 'Shortlisted', resume_url: '/uploads/demo-resume-2.pdf' },
      { job_id: jobs[4]._id, candidate_id: candidate2._id, status: 'Applied', resume_url: '/uploads/demo-resume-2.pdf' },
      { job_id: jobs[5]._id, candidate_id: candidate3._id, status: 'Interview', resume_url: '/uploads/demo-resume-3.pdf' }
    ]);

    console.log(`  ✓ ${applications.length} Applications created.\n`);

    // 5. Create Interviews (for applications with Interview status)
    console.log('Creating interviews...');
    const appWithInterview1 = applications[3]; // Frontend Developer - Alex (Interview)
    const appWithInterview2 = applications[9]; // UI/UX Designer - James (Interview)

    await Interview.create({
      application_id: appWithInterview1._id,
      interview_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
      mode: 'Google Meet',
      notes: 'Technical round - bring laptop for live coding.'
    });
    await Interview.create({
      application_id: appWithInterview2._id,
      interview_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      mode: 'Zoom',
      notes: 'Portfolio review and design discussion.'
    });

    console.log('  ✓ 2 Interviews created.\n');

    // Summary
    console.log('═══════════════════════════════════════════════════════════');
    console.log('  DEMO DATA SEEDED SUCCESSFULLY');
    console.log('═══════════════════════════════════════════════════════════\n');
    console.log('  Login with password for all:  demo123\n');
    console.log('  ADMIN:     admin@demo.com');
    console.log('  RECRUITER: sarah@techcorp.com  |  mike@innovate.io');
    console.log('  CANDIDATE: alex@email.com      |  emma@email.com  |  james@email.com');
    console.log('\n═══════════════════════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed failed:', error);
    process.exit(1);
  }
};

seed();
