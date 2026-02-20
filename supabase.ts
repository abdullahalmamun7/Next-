
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

const supabaseUrl = 'https://zdrubxtuxotqyasmsuqz.supabase.co';
const supabaseKey = 'sb_publishable_RhysQ4jCq4MYYMH0wFOd5w_Q5jJSHgh'; // This is the public key

export const supabase = createClient(supabaseUrl, supabaseKey);
