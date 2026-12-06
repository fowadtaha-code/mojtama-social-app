import { createClient } from "@supabase/supabase-js";

const rawUrl = (process.env.EXPO_PUBLIC_SUPABASE_URL || "").trim();
const isValidUrl = /^https?:\/\/.+/.test(rawUrl);
const supabaseUrl = isValidUrl ? rawUrl : "https://placeholder.supabase.co";

const rawKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "").trim();
const isAsciiKey = /^[\x21-\x7E]+$/.test(rawKey);
const supabaseAnonKey = isAsciiKey ? rawKey : "public-anon-key-placeholder";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
