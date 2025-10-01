// src/services/dbService.js
// Modular service for Supabase interactions.
// Stores/retrieves wallet scores.
// Updated to use shared Supabase client from supabaseClient.js.
// Usage: import and call storeWallet, getTopHighRisk, getTopLowRisk.

import { supabase } from './supabaseClient'; // Import shared Supabase client

// Store or update wallet
export async function storeWallet(address, riskScore, repScore, rawData) {
  const { data, error } = await supabase
    .from('wallets')
    .upsert({
      address,
      risk_score: riskScore,
      rep_score: repScore,
      data_json: rawData,
      updated_at: new Date().toISOString(),
    }, { onConflict: 'address' });

  if (error) throw error;
  return data;
}

// Get top 50 high risk
export async function getTopHighRisk() {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .order('risk_score', { ascending: false })
    .limit(50);

  if (error) throw error;
  return data;
}

// Get top 50 low risk
export async function getTopLowRisk() {
  const { data, error } = await supabase
    .from('wallets')
    .select('*')
    .order('risk_score', { ascending: true })
    .limit(50);

  if (error) throw error;
  return data;
}