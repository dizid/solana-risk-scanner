// src/services/supabaseClient.js
// Centralized Supabase client creation to avoid multiple instances in the browser context.
// This module exports a single Supabase client, ensuring it's created only once.
// Usage: Import and use in components/services (e.g., dbService.js, WalletDetail.vue).
// Dependencies: @supabase/supabase-js (already installed).
// Env vars: Uses VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from .env.

import { createClient } from '@supabase/supabase-js';

// Create and export the single Supabase client instance
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = createClient(supabaseUrl, supabaseAnonKey);