import { createClient } from '@supabase/supabase-js';

const defaultUrl = import.meta.env.VITE_SUPABASE_URL || '';
const defaultKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Allow runtime URL config from localStorage if user sets it via UI
export const getSupabaseConfig = () => {
  const customUrl = localStorage.getItem('supabase_url');
  const url = customUrl || defaultUrl;
  const key = defaultKey;
  const isConfigured = Boolean(url && !url.includes('YOUR_SUPABASE_PROJECT_REF') && key);
  return { url, key, isConfigured };
};

export const createSupabaseInstance = () => {
  const { url, key, isConfigured } = getSupabaseConfig();
  if (!isConfigured) return null;
  try {
    return createClient(url, key);
  } catch (err) {
    console.error('Failed to initialize Supabase client:', err);
    return null;
  }
};

export let supabase = createSupabaseInstance();

export const saveCustomSupabaseUrl = (newUrl) => {
  if (newUrl) {
    localStorage.setItem('supabase_url', newUrl.trim());
    supabase = createSupabaseInstance();
  }
};
