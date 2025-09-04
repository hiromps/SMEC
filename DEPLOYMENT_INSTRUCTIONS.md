# Supabase Database Deployment Instructions

## Option 1: Using Supabase Dashboard (Recommended)

1. **Open Supabase Dashboard**
   - Go to: https://app.supabase.com/project/ddonpxsmqyhnorruytxq
   - Navigate to "SQL Editor" from the left sidebar

2. **Execute the Migration**
   - Open the file: `supabase/migrations/001_initial_schema.sql`
   - Copy the entire SQL content
   - Paste it into the SQL Editor
   - Click "Run" button

3. **Verify Tables**
   - Go to "Table Editor" in the dashboard
   - You should see the following tables:
     - profiles
     - subscriptions
     - question_categories
     - questions
     - study_sessions
     - answer_history
     - favorites
     - ai_recommendations
     - learning_analytics
     - study_plans

4. **Check RLS Policies**
   - Click on each table
   - Go to "RLS Policies" tab
   - Verify that Row Level Security is enabled and policies are created

## Option 2: Using Supabase CLI

1. **Install Supabase CLI**
   ```bash
   npm install -g supabase
   ```

2. **Login to Supabase**
   ```bash
   npx supabase login
   ```

3. **Link your project**
   ```bash
   npx supabase link --project-ref ddonpxsmqyhnorruytxq
   ```

4. **Push the migration**
   ```bash
   npx supabase db push
   ```

## Option 3: Using the Deployment Script

1. **Install dependencies**
   ```bash
   npm install @supabase/supabase-js dotenv
   ```

2. **Run the deployment script**
   ```bash
   node scripts/deploy-database.js
   ```

   Note: This script method may have limitations. If it fails, use Option 1 or 2.

## Post-Deployment Verification

After deploying the database schema:

1. **Test Authentication**
   - The API endpoint should work: http://localhost:3000/api/auth/check
   - It should return success with database connection

2. **Check Triggers**
   - When a new user signs up, a profile and subscription should be automatically created

3. **Verify Indexes**
   - Performance indexes should be created for frequently queried columns

## Troubleshooting

### If tables already exist:
- Drop all tables first in SQL Editor:
  ```sql
  DROP SCHEMA public CASCADE;
  CREATE SCHEMA public;
  ```
- Then re-run the migration

### If RLS policies fail:
- Make sure you're using the service role key for admin operations
- Check that the auth schema exists

### If triggers don't work:
- Verify that the auth.users table exists
- Check Supabase Auth is properly configured

## Next Steps

After successful deployment:
1. Proceed with implementing authentication pages
2. Create sample questions for testing
3. Test the study session flow