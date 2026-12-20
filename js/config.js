// Public browser configuration only. Never place service-role or AI secrets here.
// Fill these values to enable Supabase. Leave empty to use local demo mode.
export const CONFIG = {
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",
  AI_FUNCTION_NAME: "analyze-campaigns"
};
export const isSupabaseConfigured = Boolean(CONFIG.SUPABASE_URL && CONFIG.SUPABASE_ANON_KEY);
