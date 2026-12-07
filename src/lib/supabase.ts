import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://uldrckybymlrmuinpnsn.supabase.co";
const supabasePublishableKey = "sb_publishable_b4m-TJ85_vgG0FMCoi2EbQ_Uamm-OA1";

export const supabase = createClient(supabaseUrl, supabasePublishableKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
