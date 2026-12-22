# 🎯 GREEN CENTRE - QUICK START GUIDE

**Status**: ✅ All Website Corrections Complete - Ready to Deploy Database

**What's Done**:
- ✅ Navigation corrected (7 items, proper order)
- ✅ Affiliates page updated (12 organizations)
- ✅ Services removed
- ✅ All programmes structured
- ✅ Registration wizard working
- ✅ Build successful, zero TypeScript errors

---

## 📌 YOUR IMMEDIATE ACTION ITEMS

### TODAY - Deploy Database (15-20 minutes)

**Step 1: Log into Supabase**
```
→ Go to: https://app.supabase.com
→ Log in
→ Select project: avafupuzloystdalctbg
```

**Step 2: Execute Database Schema**
```
1. Click: SQL Editor (left sidebar)
2. Click: New query
3. Open file: ADMISSIONS_SCHEMA.sql (in project root)
4. Copy entire file content
5. Paste into SQL Editor
6. Click: Run button
7. Wait for completion (should show ✅)
```

**Step 3: Create Storage Bucket**
```
1. Click: Storage (left sidebar)
2. Click: New bucket
3. Set Name: "documents"
4. Set Privacy: "Private" (NOT public!)
5. Click: Create bucket
```

**Step 4: Apply Security Policies**
```
1. Click: SQL Editor
2. Click: New query
3. Open file: STORAGE_POLICIES.sql
4. Copy entire file content
5. Paste into SQL Editor
6. Click: Run button
7. Wait for completion
```

**Step 5: Verify Setup**
```
From terminal, run:
  npx ts-node scripts/verify-database.ts

Should show:
  ✅ All tables created
  ✅ Programmes loaded
  ✅ Storage bucket exists
```

---

## ✨ AFTER DEPLOYMENT - WHAT WORKS

Once you complete the 5 steps above:

✅ **Admissions System Live**
- Visit: http://localhost:3100/programmes
- Click "Register Now" on any programme
- Fill out the form
- Submit application
- Get application reference (GCI-2026-XXXXX)

✅ **Documents Stored Securely**
- Uploaded files go to private Supabase storage
- Only authorized access allowed
- File metadata saved in database

✅ **Applications in Database**
- Visit Supabase Dashboard → Table Editor
- View `applications` table
- See all submitted applications

---

## 📁 KEY FILES LOCATION

| File | Purpose | Location |
|------|---------|----------|
| Schema | Database tables & structure | `ADMISSIONS_SCHEMA.sql` |
| Policies | Security rules | `STORAGE_POLICIES.sql` |
| Guide | Detailed deployment instructions | `DEPLOYMENT_GUIDE.md` |
| Report | Complete implementation details | `IMPLEMENTATION_REPORT.md` |
| Verify | Test database connection | `scripts/verify-database.ts` |

---

## 🌐 WEBSITE PREVIEW

Start dev server:
```bash
npm run dev
```

Then visit:
- Homepage: http://localhost:3100
- Affiliates (12 organizations): http://localhost:3100/affiliates
- Programmes: http://localhost:3100/programmes
- Registration: http://localhost:3100/admissions/registration
- Contact Us (3 options): http://localhost:3100/contact-us
- Management: http://localhost:3100/management
- About Us: http://localhost:3100/about-us

---

## 🚨 IMPORTANT NOTES

**Do NOT:**
- ❌ Modify ADMISSIONS_SCHEMA.sql (it's production-ready)
- ❌ Create the storage bucket as "Public" (must be Private)
- ❌ Skip the RLS policies (they protect your data)

**Must Complete ALL 5 Steps:**
- If you skip any step, the system won't work
- Each step depends on the previous one
- Estimated total time: 15-20 minutes

**Test Data:**
- Use fake names for testing (NOT real applicant info)
- Delete test records before going live
- Clean up test files from storage

---

## ✅ VERIFICATION CHECKLIST

After completing all 5 deployment steps:

- [ ] Step 1: Logged into Supabase
- [ ] Step 2: Executed ADMISSIONS_SCHEMA.sql
- [ ] Step 3: Created "documents" bucket (Private)
- [ ] Step 4: Executed STORAGE_POLICIES.sql
- [ ] Step 5: Ran verification script (all ✅)
- [ ] Test: Can access registration form
- [ ] Test: Can submit test application
- [ ] Test: Received application reference
- [ ] Database: Tables visible in Supabase
- [ ] Storage: Files uploaded to bucket

---

## 📞 SUPPORT

**If deployment fails:**

1. Check DEPLOYMENT_GUIDE.md Troubleshooting section
2. Review the error message carefully
3. Most issues are:
   - Table already exists (safe to ignore)
   - Storage bucket not found (create it)
   - RLS policy errors (check policies table)

---

## 🎉 YOU'RE ALL SET!

The Green Centre website is built and ready.

**Now:**
1. Deploy the database (5 steps above)
2. Test with a sample application
3. Start accepting real applications

**Later (optional):**
- Add official programme images
- Upload missing affiliate logos
- Add management team profiles
- Configure AI Agent with OpenAI API

---

## 📖 FULL DOCUMENTATION

For detailed information, see:
- `DEPLOYMENT_GUIDE.md` - Step-by-step instructions
- `IMPLEMENTATION_REPORT.md` - Complete technical details
- `START_REVIEW_HERE.txt` - Database correction overview

---

**Ready to deploy?** Start with Step 1 above! 🚀
