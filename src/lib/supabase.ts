import { createClient, SupabaseClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("SUPABASE_URL dan SUPABASE_ANON_KEY belum diisi di .env");
}

// Client umum (tanpa login): dipakai untuk register, login, dan verifikasi token
export const supabaseAnon: SupabaseClient = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

// Client atas nama user: meneruskan JWT user, jadi RLS di database tetap berlaku
export function supabaseForUser(token: string): SupabaseClient {
  return createClient(url!, anonKey!, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
