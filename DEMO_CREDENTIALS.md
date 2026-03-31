# Demo Data – Login Credentials

After running the seed script (`npm run seed` in the `backend` folder), use these accounts to demo the app.

**Password for all users:** `demo123`

---

## Admin
| Email | Role | Use |
|-------|------|-----|
| admin@demo.com | Admin | View all users, approve recruiters, analytics |

---

## Recruiters
| Email | Company | Use |
|-------|----------|-----|
| sarah@techcorp.com | TechCorp Solutions | Post jobs, view applicants, schedule interviews |
| mike@innovate.io | Innovate Labs | Same as above |

---

## Candidates
| Email | Use |
|-------|-----|
| alex@email.com | Browse jobs, view applications (Applied, Shortlisted, Interview) |
| emma@email.com | Browse jobs, view applications |
| james@email.com | Browse jobs, view applications (including Selected, Interview) |

---

## Demo data included
- **2 companies** (TechCorp Solutions, Innovate Labs)
- **6 jobs** (Full Stack, Frontend, DevOps, Junior Dev, Product Manager, UI/UX)
- **10 applications** (mixed statuses: Applied, Shortlisted, Interview, Selected, Rejected)
- **2 scheduled interviews**

---

## How to seed
From the project root:
```bash
cd backend
npm run seed
```
**Note:** The script deletes all existing users, companies, jobs, applications, and interviews, then recreates the demo data.
