const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ldkgjvddqacznpbqrtgi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxka2dqdmRkcWFjem5wYnFydGdpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDYxODkwMSwiZXhwIjoyMDg2MTk0OTAxfQ.4c8q6tc64KCyWTXb0fpWEocWUP2OdgybcwzKjM9RlVs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectProfiles() {
    console.log('Inspecting profiles table...');
    const { data, error } = await supabase.from('profiles').select('*').limit(1);
    if (error) {
        console.error('Error inspecting profiles:', error.message);
    } else {
        if (data && data.length > 0) {
            console.log('Profiles Columns:', Object.keys(data[0]));
        } else {
            console.log('Profiles table is empty.');
        }
    }
}

inspectProfiles();
