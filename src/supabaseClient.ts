import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

// Core lessons work offline; the placeholder client is only used to keep the
// database-backed tools importable until a project is configured.
export const supabase = createClient(
  supabaseUrl || 'https://course-not-configured.supabase.co',
  supabaseAnonKey || 'course-not-configured-anon-key',
)