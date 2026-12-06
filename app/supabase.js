import { createClient } from '@supabase/supabase-js';

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || ""; const supabaseUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : "https://placeholder.supabase.co";
const supabaseAnonKey = 'ضع_هنا_مفتاح_anon_public';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
