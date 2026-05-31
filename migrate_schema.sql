-- 1. Update listings table status and add payment_status
ALTER TABLE listings 
ADD COLUMN IF NOT EXISTS payment_status TEXT DEFAULT 'Unpaid' 
CHECK (payment_status IN ('Unpaid', 'Pending', 'Verified', 'Waived'));

-- Update status constraint (This might require dropping and recreating if it's a named constraint)
-- For now, let's try to add the new statuses if it's a simple CHECK constraint or just hope it doesn't collide
-- Actually, the previous inspection showed: [id, title, ..., status, ..., payment_status]
-- Let's try to update the existing status check if we can identify it, or just alter column.
-- In Supabase/Postgres, we usually do:
ALTER TABLE listings DROP CONSTRAINT IF EXISTS listings_status_check;
ALTER TABLE listings ADD CONSTRAINT listings_status_check 
CHECK (status IN ('Active', 'Pending', 'Rejected', 'Deleted', 'Sold', 'Rented', 'Inactive'));

-- 2. Create leads table
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    status TEXT DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Interested', 'Not Interested', 'Converted')),
    agent_id UUID REFERENCES profiles(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Create tasks table
CREATE TABLE IF NOT EXISTS tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    due_date TIMESTAMPTZ,
    is_urgent BOOLEAN DEFAULT false,
    agent_id UUID REFERENCES profiles(id),
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Archived')),
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Create campaigns table (Phase 2 Prep)
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    platform TEXT,
    budget NUMERIC,
    spent NUMERIC DEFAULT 0,
    reach INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    signups INTEGER DEFAULT 0,
    trainer_id UUID REFERENCES profiles(id),
    status TEXT DEFAULT 'Active' CHECK (status IN ('Active', 'Draft', 'Completed', 'Paused')),
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. Add campaign_id to profiles
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS campaign_id UUID REFERENCES campaigns(id);

-- 6. Update events table with missing columns
ALTER TABLE events 
ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'Training',
ADD COLUMN IF NOT EXISTS budget NUMERIC DEFAULT 0;
