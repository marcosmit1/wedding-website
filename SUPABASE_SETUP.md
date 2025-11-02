# Supabase Setup Guide

## Database Schema

Run this SQL in your Supabase SQL Editor:

```sql
-- Create guests table
CREATE TABLE guests (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  attending BOOLEAN,
  dietary_requirements TEXT,
  message TEXT,
  invite_token TEXT UNIQUE,
  opened_at TIMESTAMPTZ,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_guests_invite_token ON guests(invite_token);
CREATE INDEX idx_guests_email ON guests(email);
CREATE INDEX idx_guests_attending ON guests(attending);

-- Enable Row Level Security
ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

-- Policy: Allow public inserts (for RSVP form)
CREATE POLICY "Allow public inserts" ON guests
  FOR INSERT
  WITH CHECK (true);

-- Policy: Allow authenticated users to read all guests (for admin)
CREATE POLICY "Allow authenticated reads" ON guests
  FOR SELECT
  USING (auth.role() = 'authenticated');

-- Policy: Allow authenticated users to update guests (for admin)
CREATE POLICY "Allow authenticated updates" ON guests
  FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Policy: Allow authenticated users to delete guests (for admin)
CREATE POLICY "Allow authenticated deletes" ON guests
  FOR DELETE
  USING (auth.role() = 'authenticated');
```

## Creating Invite Tokens

To create invite tokens for guests, you can:

1. **Manual Method**: Insert guest records with unique tokens:
   ```sql
   INSERT INTO guests (full_name, email, invite_token)
   VALUES ('John Doe', 'john@example.com', 'unique-token-here');
   ```

2. **Generate Token Function**: Create a function to generate random tokens:
   ```sql
   CREATE OR REPLACE FUNCTION generate_invite_token()
   RETURNS TEXT AS $$
   BEGIN
     RETURN encode(gen_random_bytes(16), 'hex');
   END;
   $$ LANGUAGE plpgsql;
   
   -- Then use it:
   INSERT INTO guests (full_name, email, invite_token)
   VALUES ('Jane Doe', 'jane@example.com', generate_invite_token());
   ```

## Admin User Setup

1. Go to **Authentication** > **Users** in Supabase dashboard
2. Click **Add User** or **Invite User**
3. Enter email and password
4. Use these credentials to log in at `/admin/login`

## Storage Setup (Optional - for Photo Upload)

If you want to enable photo uploads:

```sql
-- Create storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('guest-photos', 'guest-photos', true);

-- Create policy for public uploads
CREATE POLICY "Allow public uploads" ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'guest-photos');

CREATE POLICY "Allow public reads" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'guest-photos');
```

## Testing

1. Test RSVP form at the home page
2. Test invite link: `/invite/[token]`
3. Test admin login at `/admin/login`
4. Test guest management at `/admin`

