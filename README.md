# Job Hiring Management System

A complete production-ready full-stack web application for managing job postings, applications, and interviews.

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express + MongoDB (Mongoose)
- **Authentication**: JWT + bcrypt
- **File Upload**: Multer (for resume uploads)

## Features

### Authentication System
- User roles: Admin, Recruiter, Candidate
- Secure login and registration
- Password hashing using bcrypt
- JWT-based protected routes
- Role-based access control middleware

### Candidate Features
- Create and update profile
- Upload resume (PDF)
- Browse job listings
- Apply to jobs
- Track application status (Applied, Shortlisted, Interview, Selected, Rejected)
- View interview schedule

### Recruiter Features
- Create company profile
- Post, edit, delete job listings
- View applicants per job
- Shortlist / Reject candidates
- Schedule interview (date & time)
- Update application status

### Admin Features
- View all users
- Approve or block recruiters
- View all job posts
- Basic analytics dashboard (total users, jobs, applications)

## Demo Data (Optional)

To populate the app with dummy data for a demo:

```bash
cd backend
npm run seed
```

**Password for all demo users:** `demo123`

| Role      | Email              |
|-----------|--------------------|
| Admin     | admin@demo.com     |
| Recruiter | sarah@techcorp.com |
| Recruiter | mike@innovate.io   |
| Candidate | alex@email.com     |
| Candidate | emma@email.com     |
| Candidate | james@email.com    |

See [DEMO_CREDENTIALS.md](DEMO_CREDENTIALS.md) for full details. **Note:** Seeding deletes existing users, companies, jobs, and applications.

## Project Structure

```
Job_Management/
├── backend/          # Express API server
├── frontend/         # Next.js application
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- MongoDB (v5 or higher) - Install from [mongodb.com](https://www.mongodb.com/try/download/community) or use MongoDB Atlas (cloud)
- npm or yarn

### 1. Database Setup

1. **Local MongoDB**: Make sure MongoDB is running on your machine
   ```bash
   # On Windows (if installed as service, it should start automatically)
   # On Mac/Linux:
   mongod
   ```

2. **MongoDB Atlas (Cloud)**: If using MongoDB Atlas:
   - Create a free account at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Create a cluster
   - Get your connection string

**Note**: The database will be created automatically when you first connect. No schema file needed - Mongoose models handle everything!

### 2. Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env` file from `.env.example`:
```bash
cp .env.example .env
```

4. Update `.env` with your database credentials:
```env
PORT=5000
NODE_ENV=development
# For local MongoDB:
DATABASE_URL=mongodb://localhost:27017/job_management
# For MongoDB Atlas (replace with your connection string):
# DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/job_management?retryWrites=true&w=majority
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
UPLOAD_PATH=./uploads
```

5. Create uploads directory:
```bash
mkdir uploads
```

6. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

1. Navigate to frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create `.env.local` file from `.env.local.example`:
```bash
cp .env.local.example .env.local
```

4. Update `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

5. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Default Admin Account

To create an admin user:
1. Register a new user through the frontend
2. Update the user's role to 'admin' in MongoDB:
   - Using MongoDB Compass or mongo shell:
   ```javascript
   db.users.updateOne(
     { email: 'your-email@example.com' },
     { $set: { role: 'admin' } }
   )
   ```
   - Or use the admin panel after logging in as any user, then manually update via MongoDB client

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - List all jobs (with optional search/location filters)
- `GET /api/jobs/:id` - Get job details
- `POST /api/jobs` - Create job (Recruiter only)
- `PUT /api/jobs/:id` - Update job (Recruiter only)
- `DELETE /api/jobs/:id` - Delete job (Recruiter only)

### Applications
- `POST /api/applications` - Apply to job (Candidate only, requires resume upload)
- `GET /api/applications/me` - Get my applications (Candidate)
- `GET /api/applications/job/:jobId` - Get applications for a job (Recruiter)
- `PUT /api/applications/:id/status` - Update application status (Recruiter)

### Interviews
- `POST /api/interviews` - Schedule interview (Recruiter)
- `GET /api/interviews/me` - Get my interviews (Candidate)
- `GET /api/interviews/application/:applicationId` - Get interview by application
- `PUT /api/interviews/:id` - Update interview (Recruiter)

### Companies
- `GET /api/companies/me` - Get my company (Recruiter)
- `POST /api/companies` - Create company profile (Recruiter)
- `PUT /api/companies/:id` - Update company (Recruiter)

### Admin
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/approve` - Approve/block recruiter
- `GET /api/admin/jobs` - Get all jobs
- `GET /api/admin/stats` - Get analytics
- `GET /api/admin/applications` - Get all applications

## Usage

1. **Register/Login**: Start by registering a new account (as candidate or recruiter)
2. **Recruiters**: Create a company profile, then post jobs
3. **Candidates**: Browse jobs and apply with a resume
4. **Recruiters**: Review applications, shortlist candidates, and schedule interviews
5. **Admin**: Manage users, approve recruiters, view analytics

## Production Deployment

### Backend
1. Set `NODE_ENV=production`
2. Use a strong `JWT_SECRET` (at least 32 characters)
3. Configure proper CORS origins
4. Use environment variables for all sensitive data
5. Set up proper file storage for uploads (consider cloud storage)

### Frontend
1. Build the application: `npm run build`
2. Set production API URL in `.env.local`
3. Deploy to Vercel, Netlify, or your preferred hosting

### Database
1. Use MongoDB Atlas (recommended) or a managed MongoDB service
2. Set up proper backups
3. Configure connection string with proper authentication
4. Enable MongoDB Atlas IP whitelist for production

## Security Notes

- Change default admin password in production
- Use strong JWT secrets
- Implement rate limiting for API endpoints
- Add input validation and sanitization
- Use HTTPS in production
- Implement proper file upload validation
- Add CSRF protection if needed

## License

ISC
