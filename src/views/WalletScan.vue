<!-- src/views/WalletScan.vue -->
<!-- View for scanning a wallet: input address, fetch, score, store. -->
<!-- Shows loading, errors, and results. Clean form design. -->

<template>
  <div class="scan">
    <h1>Scan Solana Wallet</h1>
    <form @submit.prevent="scanWallet">
      <input v-model="address" placeholder="Enter Solana wallet address" required />
      <button type="submit" :disabled="loading">Scan</button>
    </form>
    <p v-if="loading">Scanning...</p>
    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="result">
      <h2>Results for {{ truncateAddress(address) }}</h2>
      <p>Risk Score: <span :style="{ color: 'red' }">{{ result.riskScore }}</span></p>
      <p>Reputation Score: <span :style="{ color: 'green' }">{{ result.repScore }}</span></p>
      <p>Stored in DB for top lists.</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { fetchWalletData } from '../services/solanaService';
import { calculateScores } from '../services/scoringService';
import { storeWallet } from '../services/dbService';

const address = ref('');
const loading = ref(false);
const error = ref(null);
const result = ref(null);

async function scanWallet() {
  loading.value = true;
  error.value = null;
  try {
    const rawData = await fetchWalletData(address.value);
    const scores = calculateScores(rawData);
    await storeWallet(address.value, scores.riskScore, scores.repScore, rawData);
    result.value = scores;
  } catch (err) {
    error.value = err.message || 'Scan failed';
  } finally {
    loading.value = false;
  }
}

function truncateAddress(addr) {
  return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';
}
</script>

<style>
.scan { max-width: 600px; margin: 0 auto; padding: 20px; }
input { width: 100%; padding: 10px; margin-bottom: 10px; }
button { padding: 10px 20px; background: #007bff; color: white; border: none; cursor: pointer; }
button:disabled { background: #ccc; }
.error { color: red; }
</style>