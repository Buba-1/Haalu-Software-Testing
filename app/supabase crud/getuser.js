import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "@env";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function getUserId() {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    console.error("Error fetching user:", error.message);
    return null; // Handle errors gracefully
  }

  return data.user?.id || null; // Ensure user exists before accessing `id`
}
