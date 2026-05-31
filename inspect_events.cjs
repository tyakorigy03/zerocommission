const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://ldkgjvddqacznpbqrtgi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxka2dqdmRkcWFjem5wYnFydGdpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDYxODkwMSwiZXhwIjoyMDg2MTk0OTAxfQ.4c8q6tc64KCyWTXb0fpWEocWUP2OdgybcwzKjM9RlVs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectEvents() {
    console.log('Inspecting events table...');
    const { data, error } = await supabase.from('events').select('*').limit(1);
    if (error) {
        console.error('Error inspecting events:', error.message);
        // If it still says column does not exist, let's try to get ALL columns from information_schema
        const { data: cols, error: colError } = await supabase.rpc('get_table_columns', { table_name: 'events' });
        if (colError) {
             console.error('RPC failed, trying basic select * on a non-existent row');
             const { data: emptyData, error: emptyError } = await supabase.from('events').select('*').limit(0);
             if (emptyError) console.error('Empty select failed:', emptyError.message);
             else console.log('Events Columns (empty data):', emptyData);
        } else {
            console.log('Events Columns (RPC):', cols);
        }
    } else {
        if (data && data.length > 0) {
            console.log('Events Columns:', Object.keys(data[0]));
        } else {
            console.log('Events table is empty. Trying to get columns from a known successful query.');
             const { error: anyError } = await supabase.from('events').select('id').limit(1);
             if (anyError) console.log('id column might not exist either.');
             else console.log('id column exists.');
        }
    }
}

inspectEvents();
