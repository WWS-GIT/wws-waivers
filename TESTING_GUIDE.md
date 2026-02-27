# Local Testing Guide

## Prerequisites Setup

### 1. Install Dependencies (if not done)
```bash
npm install
```

### 2. Set Up Database

**Using Vercel Postgres (Easiest):**
1. Go to https://vercel.com/dashboard
2. Create a project → Storage → Postgres
3. Copy the `.env` variables shown
4. Paste them into your `.env.local` file
5. In Vercel dashboard, go to Query tab
6. Copy/paste contents of `schema.sql` and run it

**Using Local PostgreSQL:**
```bash
# Install PostgreSQL (if needed)
brew install postgresql
brew services start postgresql

# Create database and run schema
createdb wws_waivers
psql wws_waivers -f schema.sql

# Add to .env.local:
POSTGRES_URL=postgresql://localhost:5432/wws_waivers
```

### 3. Configure .env.local

**Minimum Required (to start testing):**
```env
ADMIN_PASSWORD=admin123
NEXT_PUBLIC_APP_URL=http://localhost:3000
POSTGRES_URL=<your-database-url>
```

**Optional (for full features):**
- `RESEND_API_KEY` - for email (get from resend.com)
- `TWILIO_*` - for SMS (get from twilio.com)

## Start Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Testing Checklist

### ✅ Public Waiver Flow

**Test 1: Complete Waiver Process**

1. **Landing Page** - http://localhost:3000
   - [ ] Page loads with welcome message
   - [ ] "Get Started" button visible

2. **Start Page** - http://localhost:3000/start
   - [ ] Enter captain name: "John Doe"
   - [ ] Select boat type: "Dinghy"
   - [ ] Select guest count: "2"
   - [ ] Click "Continue to Training Video"
   - [ ] Redirects to video page

3. **Video Page**
   - [ ] YouTube video loads (default is a sample video)
   - [ ] Watch the video to completion
   - [ ] "Continue" button becomes enabled
   - [ ] Click "Continue to Quiz"

4. **Quiz Page**
   - [ ] 5 questions displayed with A/B/C/D options
   - [ ] Answer all questions
   - [ ] Click "Submit Quiz"
   - [ ] If failed (<80%), retry with new questions
   - [ ] If passed (≥80%), see success message
   - [ ] Auto-redirects to signature page

5. **Signature Page - Guest 1 (Captain)**
   - [ ] Shows "Signing for: Captain (Guest 1 of 2)"
   - [ ] Waiver text displays for selected boat type
   - [ ] Enter full name: "John Doe"
   - [ ] Draw signature on canvas
   - [ ] Click "Save & Continue"

6. **Signature Page - Guest 2**
   - [ ] Shows "Signing for: Guest 2 (Guest 2 of 2)"
   - [ ] Enter full name: "Jane Doe"
   - [ ] Draw signature
   - [ ] Click "Save & Continue"

7. **Completion Page**
   - [ ] Shows "All Set!" success message
   - [ ] Displays session summary (captain, score, etc.)
   - [ ] Click "Download Waiver PDF"
   - [ ] PDF downloads with all signatures

**Expected Result:** Complete PDF with both signatures, quiz score of 80%+, and all session data.

---

### ✅ Admin Portal

**Test 2: Admin Login & Dashboard**

1. **Admin Login** - http://localhost:3000/admin/login
   - [ ] Enter password: `admin123` (or your ADMIN_PASSWORD)
   - [ ] Click "Login"
   - [ ] Redirects to admin dashboard

2. **Dashboard** - http://localhost:3000/admin
   - [ ] Shows statistics (Today, Week, Month, All Time counts)
   - [ ] Shows recent waivers table
   - [ ] Previously completed waiver appears in list
   - [ ] Can click "Download PDF" on waiver
   - [ ] See "Send Advance Link" form

**Test 3: Waiver Search**

1. Navigate to http://localhost:3000/admin/waivers
   - [ ] Search by captain name: "Doe"
   - [ ] Filter by boat type
   - [ ] Filter by date range
   - [ ] Results update correctly
   - [ ] Can download PDFs from results

**Test 4: Question Management**

1. Navigate to http://localhost:3000/admin/questions
   - [ ] See list of 20 sample questions
   - [ ] Click "+ Add Question"
   - [ ] Fill out question form:
     - Question: "What is the minimum age to operate a boat?"
     - Option A: "16 years old"
     - Option B: "18 years old"
     - Option C: "21 years old"
     - Option D: "No minimum"
     - Correct Answer: A
   - [ ] Click "Add Question"
   - [ ] New question appears in list
   - [ ] Click "Edit" on a question
   - [ ] Make changes and save
   - [ ] Click "Delete" to deactivate

**Test 5: Boat Type Management**

1. Navigate to http://localhost:3000/admin/boats
   - [ ] See 3 default boat types (Dinghy, 22 Foot Zodiac, Medline 9)
   - [ ] Click "+ Add Boat Type"
   - [ ] Enter name: "Jet Ski"
   - [ ] Enter HTML waiver template
   - [ ] Click "Add Boat Type"
   - [ ] New boat type appears
   - [ ] Click "Edit" to modify
   - [ ] Preview shows waiver HTML rendered

**Test 6: Configuration**

1. Navigate to http://localhost:3000/admin/config
   - [ ] Change YouTube Video URL
   - [ ] Change passing score to 70%
   - [ ] Change questions per quiz to 10
   - [ ] Click "Save Changes"
   - [ ] Success message appears

**Test 7: Send Advance Link** (requires email/SMS setup)

1. From dashboard, find "Send Advance Link" form
   - [ ] Fill in captain info
   - [ ] Select boat type and guest count
   - [ ] Enter email address (if RESEND_API_KEY configured)
   - [ ] Enter phone number (if Twilio configured)
   - [ ] Click "Send Link"
   - [ ] Check email/SMS for link
   - [ ] Click link and verify it loads session

---

## Testing Without Email/SMS

If you skip email/SMS setup, you can still test everything except:
- Sending advance links via email
- Sending advance links via SMS

All other features work independently.

## Testing Advance Links Manually

Without email/SMS configured, you can test advance links by:

1. Create a session manually in the database
2. Copy the session ID
3. Navigate to: `http://localhost:3000/waiver/[session-id]/video`

## Common Issues

### "Session not found" error
- Database not set up correctly
- Check POSTGRES_URL is correct
- Verify schema.sql was run successfully

### Video doesn't load
- YouTube video URL might be invalid
- Check configuration in admin panel
- Default URL should work for testing

### PDF generation fails
- All signatures must be completed
- Check browser console for errors
- Verify session has all required data

### Admin login fails
- Check ADMIN_PASSWORD in .env.local
- Password is case-sensitive
- Try clearing cookies

### "Missing API key" errors
- These are expected if you haven't configured Resend/Twilio
- Won't affect core waiver functionality
- Only impacts email/SMS features

## Build Test

To verify everything compiles:

```bash
npm run build
```

Should complete successfully without errors.

## Database Verification

Check your database has sample data:

```sql
-- Using psql or Vercel Postgres Query tab:
SELECT COUNT(*) FROM boat_types;     -- Should show 3
SELECT COUNT(*) FROM questions;      -- Should show 20
SELECT * FROM config;                -- Should show 3 config entries
```

## Next Steps After Testing

1. Test the complete waiver flow end-to-end
2. Verify PDF downloads correctly
3. Test admin features
4. When ready, deploy to Vercel
5. Set up production email/SMS services
6. Update NEXT_PUBLIC_APP_URL to your domain

## Support

If you encounter issues:
1. Check browser console for errors
2. Check terminal logs for server errors
3. Verify .env.local has required variables
4. Ensure database schema was applied correctly
