# Wharfside Watersports - Waiver Management System

A comprehensive web application for managing boat rental waivers, training completion, and digital signatures for Wharfside Watersports in the US Virgin Islands.

## Features

### Public Waiver Flow
- **Landing Page**: Welcome page with process overview
- **Guest Information Collection**: Capture captain info, boat type, and guest count
- **Training Video**: YouTube video player with completion tracking
- **Safety Quiz**: 5-question quiz with 80% passing requirement
- **Digital Signatures**: Canvas-based signature capture for all guests
- **PDF Generation**: Automatic waiver PDF with all signatures and data

### Admin Portal
- **Dashboard**: Real-time stats and recent waiver overview
- **Waiver Search**: Advanced search and filtering capabilities
- **Question Management**: Full CRUD operations for quiz questions
- **Boat Type Management**: Manage boat types and waiver templates
- **Configuration**: Adjust system settings (video URL, passing score, etc.)
- **Advance Link**: Send pre-populated waiver links via email/SMS

## Tech Stack

- **Frontend**: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Database**: Vercel Postgres (consider migrating to Neon)
- **Authentication**: Simple password-based admin auth with bcrypt
- **Email**: Resend API
- **SMS**: Twilio API
- **PDF Generation**: @react-pdf/renderer
- **Digital Signatures**: react-signature-canvas

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Vercel account (for Postgres database)
- Resend API key (for email)
- Twilio account (for SMS)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd wws-waivers
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**

Copy `.env.example` to `.env.local` and fill in the values:

```bash
cp .env.example .env.local
```

Required environment variables:
```env
# Database (get from Vercel Postgres dashboard)
POSTGRES_URL=
POSTGRES_PRISMA_URL=
POSTGRES_URL_NON_POOLING=
POSTGRES_USER=
POSTGRES_HOST=
POSTGRES_PASSWORD=
POSTGRES_DATABASE=

# Admin password (plain text for development, hashed for production)
ADMIN_PASSWORD=your-secure-password

# Email service (sign up at resend.com)
RESEND_API_KEY=re_your_api_key

# SMS service (sign up at twilio.com)
TWILIO_ACCOUNT_SID=AC...
TWILIO_AUTH_TOKEN=...
TWILIO_PHONE_NUMBER=+1...

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

4. **Set up the database**

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed instructions.

Quick setup via Vercel Dashboard:
- Go to Vercel > Storage > Create Postgres Database
- Copy environment variables to `.env.local`
- Run the `schema.sql` file in the Vercel Postgres Query tab

5. **Run the development server**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
/app                      # Next.js App Router pages
  /page.tsx              # Landing page
  /start/                # Guest info collection
  /waiver/[sessionId]/   # Waiver flow (video, quiz, sign, complete)
  /advance/[token]/      # Advance link entry point
  /admin/                # Admin portal
  /api/                  # API routes
/components              # Reusable React components
/lib                     # Utility functions and database queries
  /db.ts                # Database client and queries
  /auth.ts              # Authentication helpers
  /email.ts             # Email service
  /sms.ts               # SMS service
  /pdf-generator.tsx    # PDF generation
  /quiz.ts              # Quiz logic
/types                   # TypeScript type definitions
schema.sql              # Database schema
middleware.ts           # Next.js middleware (auth protection)
```

## Usage

### For Captains (Public Flow)

1. Visit the application URL
2. Click "Get Started"
3. Enter captain information and select boat type
4. Watch the complete training video
5. Pass the safety quiz (80% required)
6. Sign the waiver digitally
7. Have all guests sign the waiver
8. Download the completed PDF

### For Administrators

1. Navigate to `/admin/login`
2. Enter admin password
3. Access features:
   - View dashboard statistics
   - Search and download waivers
   - Manage quiz questions
   - Update boat types and waiver templates
   - Send advance waiver links
   - Adjust system configuration

## Deployment

### Deploy to Vercel

1. **Push to GitHub**
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

2. **Connect to Vercel**
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Add environment variables from `.env.local`
- Deploy

3. **Set up database**
- Follow steps in DATABASE_SETUP.md using Vercel Postgres

4. **Configure services**
- Update `NEXT_PUBLIC_APP_URL` to your Vercel domain
- Update Resend sender domain (if using custom domain)
- Update Twilio callback URLs if needed

## Security Considerations

- Admin password is hashed with bcryptjs in production
- HTTP-only cookies for admin sessions
- SQL injection protection via parameterized queries
- XSS prevention with proper escaping
- Session tokens expire after 72 hours
- IP address logging for signature audit trail

## Troubleshooting

### Database Connection Issues
- Verify environment variables are set correctly
- Check Vercel Postgres dashboard for connection status
- Ensure database is in the same region as deployment

### Email/SMS Not Sending
- Verify API keys are correct
- Check Resend/Twilio dashboard for errors
- Ensure sender domain is verified (for production email)

### Video Not Loading
- Check YouTube video URL in configuration
- Ensure video is public or unlisted (not private)
- Verify YouTube iframe API is accessible

### PDF Generation Fails
- Check all required data is present (session, signatures, boat type)
- Verify signature data is valid base64
- Check server logs for specific errors

## License

Copyright © 2024 Wharfside Watersports. All rights reserved.
