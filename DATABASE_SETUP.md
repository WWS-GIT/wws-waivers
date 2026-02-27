# Database Setup Instructions

## Prerequisites
- Vercel account
- Vercel Postgres database (or Neon database as recommended)

## Setup Steps

### 1. Create Database
1. Go to Vercel Dashboard
2. Navigate to Storage tab
3. Create a new Postgres database
4. Copy the environment variables to `.env.local`

### 2. Run Schema
You can run the schema in several ways:

#### Option A: Using Vercel Postgres Dashboard
1. Go to your Postgres database in Vercel Dashboard
2. Click on "Query" tab
3. Copy and paste the contents of `schema.sql`
4. Click "Run Query"

#### Option B: Using psql CLI
```bash
psql $POSTGRES_URL -f schema.sql
```

#### Option C: Using a database client
1. Use any PostgreSQL client (TablePlus, DBeaver, pgAdmin, etc.)
2. Connect using the credentials from Vercel
3. Execute the `schema.sql` file

### 3. Verify Setup
Run this query to verify tables were created:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public';
```

You should see:
- boat_types
- questions
- waiver_sessions
- waiver_signatures
- config

### 4. Check Sample Data
The schema includes sample data:
- 3 boat types
- 20 quiz questions
- Default configuration

Verify with:
```sql
SELECT COUNT(*) FROM boat_types;
SELECT COUNT(*) FROM questions;
SELECT * FROM config;
```

## Migration to Neon (Recommended)

Since `@vercel/postgres` is deprecated, consider migrating to Neon:

1. Follow Vercel's migration guide: https://neon.com/docs/guides/vercel-postgres-transition-guide
2. Update database connection strings in `.env.local`
3. The SQL schema remains the same

## Troubleshooting

### Connection Issues
- Ensure environment variables are set correctly
- Check that the database is in the same region as your deployment
- Verify network access permissions

### Schema Errors
- If tables already exist, you may need to drop them first (careful with production data!)
- Check for any SQL syntax errors in the output

### Sample Data Issues
- The `ON CONFLICT DO NOTHING` clauses prevent duplicate data
- If re-running, sample data will be skipped if it already exists
