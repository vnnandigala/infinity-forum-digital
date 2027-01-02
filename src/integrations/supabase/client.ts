import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// Public forms submit anonymously. No web session or editor sign-in is needed.
export const supabase = createClient<Database>(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
);
