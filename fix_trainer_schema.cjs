const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ldkgjvddqacznpbqrtgi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxka2dqdmRkcWFjem5wYnFydGdpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDYxODkwMSwiZXhwIjoyMDg2MTk0OTAxfQ.4c8q6tc64KCyWTXb0fpWEocWUP2OdgybcwzKjM9RlVs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixSchema() {
    console.log('Adding trainer_id to profiles...');
    const sql = `ALTER TABLE profiles ADD COLUMN IF NOT EXISTS trainer_id UUID REFERENCES profiles(id);`;
    
    const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
    
    if (error) {
        console.error('Error adding column:', error.message);
    } else {
        console.log('Successfully added trainer_id column to profiles table.');
    }
}

fixSchema();
