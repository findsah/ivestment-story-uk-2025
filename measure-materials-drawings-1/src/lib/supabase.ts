import { createClient } from '@supabase/supabase-js';


// Initialize Supabase client
// Using direct values from project configuration
const supabaseUrl = 'https://iuoinfpcfhjgbqarenbi.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Iml1b2luZnBjZmhqZ2JxYXJlbmJpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA0ODk4MTAsImV4cCI6MjA2NjA2NTgxMH0.-LoWohtMJMj3CyICflIVTPFuV6zlyTgGBNyCCUWw418';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };