import { createClient } from '@supabase/supabase-js';

const EXTERNAL_SUPABASE_URL = "https://zokivdvrsgmxoxhxccuj.supabase.co";
const EXTERNAL_SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inpva2l2ZHZyc2dteG94aHhjY3VqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc0OTM4MjUsImV4cCI6MjA3MzA2OTgyNX0.CZbITVjQ4dxgNoytnQZ94YCyVS6jLN_DbLsltM9TQlY";

export const supabase = createClient(EXTERNAL_SUPABASE_URL, EXTERNAL_SUPABASE_ANON_KEY, {
  auth: {
    storage: localStorage,
    persistSession: true,
    autoRefreshToken: true,
  }
});
