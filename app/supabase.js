import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://zirdownggokfkuxvxae.supabase.co";
const supabaseAnonKey = "YOUR_REAL_ANON_KEY";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
