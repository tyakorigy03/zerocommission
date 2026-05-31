const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ldkgjvddqacznpbqrtgi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxka2dqdmRkcWFjem5wYnFydGdpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDYxODkwMSwiZXhwIjoyMDg2MTk0OTAxfQ.4c8q6tc64KCyWTXb0fpWEocWUP2OdgybcwzKjM9RlVs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectSchema() {
    const tables = ['listings', 'profiles', 'service_requests', 'commissions'];
    for (const table of tables) {
        console.log(`Inspecting ${table} table...`);
        const { data, error } = await supabase.from(table).select('*').limit(1);
        if (error) {
            console.error(`Error inspecting ${table}:`, error.message);
        } else {
            if (data && data.length > 0) {
                console.log(`${table} Columns:`, Object.keys(data[0]));
            } else {
                console.log(`${table} has no data, but let's try to get columns another way or trust schema.`);
                // If no data, we could try to insert/rollback or just try to get a single column that we know should exist
                // but let's see if we have data first.
            }
        }
        console.log('---');
    }
}

inspectSchema();
