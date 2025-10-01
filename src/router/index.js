// src/router/index.js
// Vue Router configuration for the app.
// Defines routes for Dashboard, WalletScan, and WalletDetail views.
// Uses lazy loading for performance and modularity.
// Updated to add WalletDetail route with dynamic address param.

import { createRouter, createWebHistory } from 'vue-router';

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
  },
  {
    path: '/scan',
    name: 'Scan',
    component: () => import('../views/WalletScan.vue'),
  },
  {
    path: '/wallet/:address',
    name: 'WalletDetail',
    component: () => import('../views/WalletDetail.vue'),
    props: true, // Pass route params as props
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;