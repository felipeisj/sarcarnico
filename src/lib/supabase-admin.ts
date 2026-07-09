import { createClient } from '@supabase/supabase-js';
import { supabase as clientSupabase, isSupabaseMocked } from './supabase';
import ws from 'ws';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY || '';

const isConfigured = Boolean(supabaseUrl && (serviceRoleKey || anonKey));

const realAdminSupabase = isConfigured
  ? createClient(supabaseUrl, serviceRoleKey || anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    realtime: {
      transport: ws as any,
    }
  })
  : null;

export const supabaseAdmin = isSupabaseMocked
  ? clientSupabase
  : (realAdminSupabase as any);
