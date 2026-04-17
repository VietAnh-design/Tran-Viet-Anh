import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://rojlrhcsqjziwfmxiqag.supabase.co';
const supabaseAnonKey = 'sb_publishable_7-5XeH8bTAfHsrj5Etm02A_QsXl8yyO';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);


