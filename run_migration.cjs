const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = 'https://ldkgjvddqacznpbqrtgi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imxka2dqdmRkcWFjem5wYnFydGdpIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MDYxODkwMSwiZXhwIjoyMDg2MTk0OTAxfQ.4c8q6tc64KCyWTXb0fpWEocWUP2OdgybcwzKjM9RlVs';

const supabase = createClient(supabaseUrl, supabaseKey);

async function runMigration() {
    const sql = fs.readFileSync('migrate_schema.sql', 'utf8');
    console.log("Running migration...");

    // Split SQL into individual statements to handle potential errors better
    const statements = sql.split(';').filter(s => s.trim() !== '');

    for (let statement of statements) {
        console.log(`Executing: ${statement.substring(0, 50)}...`);
        const { error } = await supabase.rpc('exec_sql', { sql_query: statement });
        if (error) {
            console.error("Migration Error:", error.message);
            // Some errors like "column already exists" are fine
        }
    }
    console.log("Migration finished.");
}

runMigration();
