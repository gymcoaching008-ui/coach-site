import { createBrowserClient } from "@supabase/ssr";

// Browser-side Supabase client, used only to upload check-in photos straight
// to private storage (server actions have a small upload limit).
export function createClient() {
  return createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
}
