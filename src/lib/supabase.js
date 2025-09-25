import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env?.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env?.VITE_SUPABASE_ANON_KEY;

console.log('🔍 Supabase Configuration Check:');
console.log('URL:', supabaseUrl ? '✅ Set' : '❌ Missing');
console.log('Anon Key:', supabaseAnonKey ? '✅ Set' : '❌ Missing');

// Check if URL is valid
const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

let supabaseClient = null;
let isSupabaseAvailable = false;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('⚠️ Supabase environment variables missing. Running in offline mode.');
} else if (!isValidUrl(supabaseUrl)) {
  console.warn('⚠️ Invalid Supabase URL. Running in offline mode.');
} else {
  try {
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true
      }
    });
    isSupabaseAvailable = true;
    console.log('✅ Supabase client initialized successfully');
  } catch (error) {
    console.warn('⚠️ Failed to initialize Supabase client:', error.message);
  }
}

// Create a mock supabase client for offline mode
const createMockSupabase = () => ({
  auth: {
    signUp: () => Promise.resolve({ data: null, error: { message: 'Offline mode - authentication disabled' } }),
    signInWithPassword: () => Promise.resolve({ data: null, error: { message: 'Offline mode - authentication disabled' } }),
    signOut: () => Promise.resolve({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    getUser: () => Promise.resolve({ data: { user: null }, error: null }),
    resetPasswordForEmail: () => Promise.resolve({ data: null, error: { message: 'Offline mode - password reset disabled' } }),
    updateUser: () => Promise.resolve({ data: null, error: { message: 'Offline mode - user update disabled' } })
  },
  from: () => ({
    select: () => ({
      eq: () => ({
        single: () => Promise.resolve({ data: null, error: { message: 'Offline mode - database access disabled' } })
      })
    }),
    insert: () => Promise.resolve({ data: null, error: { message: 'Offline mode - database access disabled' } }),
    update: () => Promise.resolve({ data: null, error: { message: 'Offline mode - database access disabled' } }),
    delete: () => Promise.resolve({ data: null, error: { message: 'Offline mode - database access disabled' } })
  })
});

export const supabase = supabaseClient || createMockSupabase();
export { isSupabaseAvailable };

// Test the connection
supabase.auth.getSession().then(({ data, error }) => {
  if (error) {
    console.error('❌ Supabase connection test failed:', error);
  } else {
    console.log('✅ Supabase client initialized successfully');
  }
}).catch((error) => {
  console.error('❌ Supabase initialization error:', error);
});
