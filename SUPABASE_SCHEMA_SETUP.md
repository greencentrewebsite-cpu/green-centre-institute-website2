# Supabase Database Schema - Quick Start

This document provides the SQL commands needed to set up the Supabase database for the Green Centre Institute website.

## ⚡ Quick Setup (Copy & Paste)

1. **Log into Supabase Dashboard**
   - Go to https://app.supabase.com
   - Select your project: `avafupuzloystdalctbg`

2. **Open SQL Editor**
   - Click "SQL Editor" in the left sidebar
   - Click "New query"

3. **Copy & Paste the Schema Below**
   - Select all SQL code below
   - Paste into the SQL editor
   - Click "Run"

4. **Verify**
   - Check the "Tables" section to see your new tables

## 📝 Database Schema SQL

```sql
-- =====================================================
-- Create Users Table
-- =====================================================
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  name VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Profiles Table (extends users)
-- =====================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  username VARCHAR(255) UNIQUE,
  bio TEXT,
  avatar_url VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Blog Posts Table
-- =====================================================
CREATE TABLE IF NOT EXISTS blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT,
  author_id UUID REFERENCES users(id),
  published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Services Table
-- =====================================================
CREATE TABLE IF NOT EXISTS services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  description TEXT,
  price DECIMAL(10, 2),
  image_url VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Events Table
-- =====================================================
CREATE TABLE IF NOT EXISTS events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  date TIMESTAMP WITH TIME ZONE NOT NULL,
  location VARCHAR(255),
  image_url VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Messages Table (for contact form)
-- =====================================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Applications Table (for program applications)
-- =====================================================
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  programme VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  reference_number VARCHAR(100) UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- Create Indexes for Performance
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_author_id ON blog_posts(author_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published ON blog_posts(published);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at DESC);
CREATE INDEX IF NOT EXISTS idx_applications_status ON applications(status);
CREATE INDEX IF NOT EXISTS idx_applications_email ON applications(email);
CREATE INDEX IF NOT EXISTS idx_applications_student_name ON applications(student_name);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
CREATE INDEX IF NOT EXISTS idx_messages_created_at ON messages(created_at DESC);
```

## 🔒 Enable Row-Level Security (Optional but Recommended)

```sql
-- =====================================================
-- Enable RLS on all tables
-- =====================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE applications ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- Public Read Access Policies
-- =====================================================

-- Allow public to read published blog posts
CREATE POLICY "public_read_blog_posts" ON blog_posts
  FOR SELECT USING (published = TRUE);

-- Allow public to read services
CREATE POLICY "public_read_services" ON services
  FOR SELECT USING (true);

-- Allow public to read events
CREATE POLICY "public_read_events" ON events
  FOR SELECT USING (true);

-- =====================================================
-- Public Write Access (for forms)
-- =====================================================

-- Allow anyone to submit messages
CREATE POLICY "allow_public_messages" ON messages
  FOR INSERT WITH CHECK (true);

-- Allow anyone to submit applications
CREATE POLICY "allow_public_applications" ON applications
  FOR INSERT WITH CHECK (true);
```

## 📦 Create Storage Buckets

After creating tables, create storage buckets:

1. **In Supabase Dashboard:**
   - Click "Storage" in left sidebar
   - Click "New bucket"

2. **Create "documents" bucket:**
   - Name: `documents`
   - Privacy: Private
   - Click "Create bucket"

3. **Create "images" bucket:**
   - Name: `images`
   - Privacy: Public
   - Click "Create bucket"

## ✅ Verify Setup

After running the SQL:

1. Check **Tables** in left sidebar - you should see:
   - applications
   - blog_posts
   - events
   - messages
   - profiles
   - services
   - users

2. Check **Storage** in left sidebar - you should see:
   - documents
   - images

3. Run the verification script:
   ```bash
   cd /workspaces/green-centre-institute-website2
   npm run dev
   ```
   Then navigate to http://localhost:3100/contact-us and try submitting a message.

## 🧪 Test Data (Optional)

Add sample data for testing:

```sql
-- Insert test user
INSERT INTO users (email, name) VALUES 
  ('admin@greencentre.org', 'Administrator');

-- Insert test services
INSERT INTO services (name, description) VALUES
  ('Basic Programme', 'Foundational training in natural medicine'),
  ('Diploma Programme', 'Comprehensive diploma in natural medicine'),
  ('BSc Degree', 'Bachelor of Science in Natural Medicine');

-- Insert test event
INSERT INTO events (title, description, date, location) VALUES
  ('Open House', 'Visit our campus and learn about our programmes', 
   NOW() + INTERVAL '30 days', 'Green Centre Institute');

-- Insert test blog post
INSERT INTO blog_posts (title, slug, content, published)
VALUES ('Welcome to Green Centre', 'welcome-to-green-centre', 
  'Welcome to our blog! Learn about natural medicine and wellness.', TRUE);
```

## 🆘 Troubleshooting

### Error: "Already exists"
- The tables already exist - this is fine! Delete and re-run if you want a fresh setup.

### Error: "Permission denied"
- Make sure you're using the project's admin key (not public anon key) in the SQL editor.

### Can't see tables after running SQL
- Refresh the page (Cmd+R or Ctrl+R)
- Check the "Schema" dropdown at the top - make sure "public" is selected

## 📚 Next Steps

1. ✅ Create database schema (you are here)
2. Create storage buckets
3. Configure Row-Level Security policies
4. Test with the application
5. Deploy to production

## 📖 More Information

- Full setup guide: [SUPABASE_SETUP.md](./SUPABASE_SETUP.md)
- Verification report: [SUPABASE_VERIFICATION_REPORT.md](./SUPABASE_VERIFICATION_REPORT.md)
- Supabase documentation: https://supabase.com/docs
