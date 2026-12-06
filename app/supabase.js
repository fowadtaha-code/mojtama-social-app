import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://zrrdowmggokfkuxvuxse.supabase.co";
const supabaseAnonKey = "PASTE_EXACT_KEY_HERE";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
