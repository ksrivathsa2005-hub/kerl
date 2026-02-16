# Test User Credentials

## Default Test Users for Job Portal

### Admin Users
| Username | Password | Email | Role |
|----------|----------|-------|------|
| admin | admin@123 | admin@jobportal.com | Admin |
| admin_test | Test@123 | admin.test@jobportal.com | Admin |

---

### Recruiter Users
| Username | Password | Company |
|----------|----------|---------|
| recruiter1 | Recruiter@123 | TechCorp Solutions |
| recruiter2 | Recruiter@123 | InnovateTech Inc |
| recruiter3 | Recruiter@123 | Digital Minds Agency |
| hr_lead | HRLead@123 | Global Consulting Group |
| hiring_manager | Manager@123 | StartUp Ventures |

---

### Applicant Users
| Username | Password | Email | Experience |
|----------|----------|-------|-----------|
| applicant1 | Applicant@123 | john.doe@email.com | 2 years |
| applicant2 | Applicant@123 | jane.smith@email.com | 5 years |
| applicant3 | Applicant@123 | mike.johnson@email.com | Fresher |
| developer1 | Dev@123 | dev.user@email.com | 3 years |
| designer1 | Design@123 | design.pro@email.com | 4 years |
| applicant_new | NewUser@123 | newuser@email.com | 1 year |

---

## How to Create New Test Users

### Register as Applicant
1. Navigate to `http://localhost:3001/register-applicant`
2. Fill in the registration form:
   - Full Name
   - Email
   - Contact Number
   - Education details
   - Professional experience (optional)
   - Skills (comma-separated)
   - Username (for login)
   - Password
3. Upload resume (PDF/DOC files, max 5MB)
4. Submit to auto-login

### Register as Recruiter
1. Navigate to `http://localhost:3001/register-recruiter`
2. Fill in multi-step form:
   - **Step 1**: Company info + credentials
   - **Step 2**: Business verification details
   - **Step 3**: Address details
3. Wait for admin approval (status visible in Admin > Verifications)
4. Login only after admin approval

### Promote to Admin
Only existing admins can promote users to admin role via the Admin Dashboard.

---

## Quick Login Flow

```
1. Go to http://localhost:3001/login
2. Enter username and password from above
3. Click "Initialize" button
```

---

## Default Passwords Format
- All test passwords are case-sensitive
- They follow pattern: `[Role]@123` or `[Name]@123`
- Change in production to secure random passwords
- Use HTTPS in production

---

## Notes for Testing

- **Email Verification**: Currently bypassed for testing
- **Resume Upload**: Required for applicant applications
- **Admin Approval**: Recruiters need admin verification before using system
- **Job Applications**: Applicants can apply multiple times, but "Already Applied" badge prevents duplicate applications
- **Saved Jobs**: Users can save jobs and retrieve later from dashboard

---

## API Authentication
All API requests require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

Tokens are obtained from login endpoint:
- POST `/api/auth/login`
- Body: `{ "username": "...", "password": "..." }`
- Returns: `{ token, role, username }`

---

**Last Updated**: 14 February 2026
