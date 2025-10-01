<!-- src/views/WalletDetail.vue -->
<!-- View for displaying detailed wallet insights: scores, transactions, balances, staking, risk indicators. -->
<!-- Fetches data from Supabase; falls back to API if not found. -->
<!-- Clean, responsive design with tables and badges for clarity. -->

<template>
  <div class="wallet-detail">
    <h1>Wallet Details: {{ truncateAddress(address) }}</h1>
    <div v-if="loading">Loading...</div>
    <div v-else-if="error" class="error">{{ error }}</div>
    <div v-else-if="walletData">
      <!-- Scores -->
      <section class="scores">
        <h2>Scores</h2>
        <p>Risk Score: <span :class="riskClass">{{ walletData.risk_score }}</span></p>
        <p>Reputation Score: <span class="rep-score">{{ walletData.rep_score }}</span></p>
      </section>

      <!-- Risk Indicators -->
      <section class="risk-indicators">
        <h2>Risk Indicators</h2>
        <ul>
          <li v-if="walletData.data_json.goplus.malicious_address === '1'">
            <span class="badge danger">Malicious Address</span> Known malicious activity detected.
          </li>
          <li v-if="walletData.data_json.goplus.phishing_activities === '1'">
            <span class="badge danger">Phishing Activity</span> Associated with phishing.
          </li>
          <li v-else>No known malicious activity.</li>
        </ul>
      </section>

      <!-- Token Balances -->
      <section class="balances">
        <h2>Token Balances</h2>
        <table v-if="walletData.data_json.balances?.tokens?.length">
          <thead>
            <tr>
              <th>Token</th>
              <th>Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="token in walletData.data_json.balances.tokens" :key="token.mint">
              <td>{{ token.mint }}</td>
              <td>{{ (token.amount / Math.pow(10, token.decimals)).toFixed(2) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else>No tokens held.</p>
        <p>SOL Balance: {{ (walletData.data_json.balances.nativeBalance / 1e9).toFixed(2) }} SOL</p>
      </section>

      <!-- Staking Info -->
      <section class="staking">
        <h2>Staking</h2>
        <ul v-if="walletData.data_json.stakeAccounts?.length">
          <li v-for="stake in walletData.data_json.stakeAccounts" :key="stake.account">
            {{ (stake.lamports / 1e9).toFixed(2) }} SOL staked to validator {{ stake.validatorVoteAddress || 'unknown' }}
          </li>
        </ul>
        <p v-else>Not staking.</p>
      </section>

      <!-- Transaction History -->
      <section class="transactions">
        <h2>Recent Transactions (Last {{ walletData.data_json.txns?.length || 0 }})</h2>
        <table v-if="walletData.data_json.txns?.length">
          <thead>
            <tr>
              <th>Signature</th>
              <th>Timestamp</th>
              <th>Type</th>
              <th>Amount (SOL)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="txn in walletData.data_json.txns" :key="txn.signature">
              <td :title="txn.signature">{{ truncateAddress(txn.signature) }}</td>
              <td>{{ new Date(txn.timestamp * 1000).toLocaleString() }}</td>
              <td>{{ txn.type || 'Unknown' }}</td>
              <td>{{ (txn.nativeTransfers?.[0]?.amount / 1e9 || 0).toFixed(2) }}</td>
              <td :class="{ success: txn.result === 'success', error: txn.result !== 'success' }">
                {{ txn.result || 'Unknown' }}
              </td>
            </tr>
          </tbody>
        </table>
        <p v-else>No transactions available.</p>
      </section>
    </div>
    <p v-else>Wallet not found. <router-link to="/scan">Scan it now</router-link>.</p>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'; // Added computed import to fix ReferenceError
import { useRoute } from 'vue-router';
import { fetchWalletData } from '../services/solanaService';
import { calculateScores } from '../services/scoringService';
import { storeWallet } from '../services/dbService';
import { supabase } from '../services/supabaseClient'; // Import shared Supabase client

// Route params
const route = useRoute();
const address = ref(route.params.address);
const walletData = ref(null);
const loading = ref(false);
const error = ref(null);

// Fetch wallet data on mount
onMounted(async () => {
  loading.value = true;
  error.value = null;
  try {
    // Try Supabase first
    const { data } = await supabase.from('wallets').select('*').eq('address', address.value).single();
    if (data) {
      walletData.value = data;
    } else {
      // Fetch from APIs if not in DB
      const rawData = await fetchWalletData(address.value);
      const scores = calculateScores(rawData);
      await storeWallet(address.value, scores.riskScore, scores.repScore, rawData);
      walletData.value = { address, risk_score: scores.riskScore, rep_score: scores.repScore, data_json: rawData };
    }
  } catch (err) {
    error.value = err.message || 'Failed to load wallet details';
  } finally {
    loading.value = false;
  }
});

// Computed class for risk score color
const riskClass = computed(() => {
  const score = walletData.value?.risk_score || 0;
  return score > 70 ? 'badge danger' : score > 30 ? 'badge warning' : 'badge success';
});

// Utility to truncate addresses/signatures
function truncateAddress(str) {
  return str ? `${str.slice(0, 6)}...${str.slice(-4)}` : '';
}
</script>

<style scoped>
.wallet-detail {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.scores, .risk-indicators, .balances, .staking, .transactions {
  margin-bottom: 30px;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 10px;
}
th, td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}
th {
  background-color: #f2f2f2;
}
.badge {
  padding: 5px 10px;
  border-radius: 4px;
  margin-right: 10px;
}
.danger {
  background-color: #ff4d4f;
  color: white;
}
.warning {
  background-color: #ffeb3b;
  color: black;
}
.success {
  background-color: #52c41a;
  color: white;
}
.rep-score {
  background-color: #52c41a;
  color: white;
  padding: 5px 10px;
  border-radius: 4px;
}
.error {
  color: red;
}
@media (max-width: 768px) {
  table {
    font-size: 14px;
  }
  .wallet-detail {
    padding: 10px;
  }
}
</style>