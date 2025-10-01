<!-- src/views/Dashboard.vue -->
<!-- Dashboard view for top 50 high/low risk wallets. -->
<!-- Updated to make wallet addresses clickable, linking to WalletDetail view. -->
<!-- Uses tables for clear data presentation. Responsive, with tooltips. -->

<template>
  <div class="dashboard">
    <h1>Solana Wallet Risk Dashboard</h1>
    <section>
      <h2>Top 50 High Risk Wallets</h2>
      <table v-if="highRisk.length">
        <thead>
          <tr>
            <th>Address</th>
            <th>Risk Score</th>
            <th>Rep Score</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="wallet in highRisk" :key="wallet.id">
            <td :title="wallet.address">
              <router-link :to="`/wallet/${wallet.address}`">
                {{ truncateAddress(wallet.address) }}
              </router-link>
            </td>
            <td :style="{ color: 'red' }">{{ wallet.risk_score }}</td>
            <td :style="{ color: 'green' }">{{ wallet.rep_score }}</td>
            <td>{{ new Date(wallet.updated_at).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else>No data yet. Scan some wallets!</p>
    </section>
    <section>
      <h2>Top 50 Low Risk Wallets</h2>
      <table v-if="lowRisk.length">
        <thead>
          <tr>
            <th>Address</th>
            <th>Risk Score</th>
            <th>Rep Score</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="wallet in lowRisk" :key="wallet.id">
            <td :title="wallet.address">
              <router-link :to="`/wallet/${wallet.address}`">
                {{ truncateAddress(wallet.address) }}
              </router-link>
            </td>
            <td :style="{ color: 'green' }">{{ wallet.risk_score }}</td>
            <td :style="{ color: 'green' }">{{ wallet.rep_score }}</td>
            <td>{{ new Date(wallet.updated_at).toLocaleDateString() }}</td>
          </tr>
        </tbody>
      </table>
      <p v-else>No data yet. Scan some wallets!</p>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { getTopHighRisk, getTopLowRisk } from '../services/dbService';

const highRisk = ref([]);
const lowRisk = ref([]);

onMounted(async () => {
  try {
    highRisk.value = await getTopHighRisk();
    lowRisk.value = await getTopLowRisk();
  } catch (error) {
    console.error('Error loading dashboard:', error);
  }
});

function truncateAddress(addr) {
  return addr ? `${addr.slice(0, 6)}...${addr.slice(-4)}` : '';
}
</script>

<style>
.dashboard {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 40px;
}
th, td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: left;
}
th {
  background-color: #f2f2f2;
}
a {
  color: #007bff;
  text-decoration: none;
}
a:hover {
  text-decoration: underline;
}
@media (max-width: 768px) {
  table {
    font-size: 14px;
  }
}
</style>