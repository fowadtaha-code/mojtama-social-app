import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://zrrdowmggokfkuxvuxse.supabase.co";
const supabaseAnonKey = "Sb_publishable_ySYV1HwQSqeN8Oi3WU68fw_2SzsW2Kf";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
