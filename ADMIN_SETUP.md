# Admin Setup Guide

## Quick Fix: Approve Your Recruiter Account

If you're seeing "Your account is pending approval", you have 3 options:

### Option 1: Create Admin User via Script (Easiest)

1. Open a new terminal in the `backend` folder
2. Run the script:
```bash
cd backend
npm run create-admin
```

This will create an admin user with:
- Email: `admin@jobmanagement.com`
- Password: `admin123`

**Or customize it:**
```bash
npm run create-admin your-email@example.com your-password "Your Name"
```

3. Log in with the admin credentials at `http://localhost:3000/login`
4. Go to Admin Dashboard → Users
5. Find your recruiter account and click "Approve"

---

### Option 2: Update Existing User to Admin (via Script)

If you already registered a user:

```bash
cd backend
npm run create-admin your-email@example.com your-password "Your Name"
```

This will update your existing user to admin role.

---

### Option 3: Manual MongoDB Update

1. **Using MongoDB Compass:**
   - Connect to your MongoDB Atlas cluster
   - Navigate to `job_management` database → `users` collection
   - Find your user document
   - Update:
     ```json
     {
       "role": "admin",
       "is_approved": true
     }
     ```

2. **Using MongoDB Shell:**
   ```javascript
   use job_management
   db.users.updateOne(
     { email: "your-email@example.com" },
     { $set: { role: "admin", is_approved: true } }
   )
   ```

3. **Or approve your recruiter directly:**
   ```javascript
   db.users.updateOne(
     { email: "your-recruiter-email@example.com" },
     { $set: { is_approved: true } }
   )
   ```

---

## After Setup

Once you have admin access:
1. Log in as admin
2. Navigate to Admin Dashboard → Users
3. Find recruiters with "Pending" status
4. Click "Approve" to activate their accounts

---

## Default Admin Credentials (if using script)

- **Email:** admin@jobmanagement.com
- **Password:** admin123

**⚠️ IMPORTANT:** Change the password after first login in production!
