<!-- src/App.vue -->
<!-- Root component for the Solana Risk Scanner app. -->
<!-- Provides a simple navigation bar and router-view for page rendering. -->
<!-- Keeps design clean and responsive, with minimal interference to existing structure. -->
<!-- Uses basic CSS for layout; can be extended with Tailwind later if needed. -->

<template>
  <div class="app-container">
    <!-- Navigation bar for switching between pages -->
    <nav class="nav">
      <router-link to="/" class="nav-link">Dashboard</router-link>
      <router-link to="/scan" class="nav-link">Scan Wallet</router-link>
    </nav>
    <!-- Main content area for routed pages -->
    <router-view class="content" />
  </div>
</template>

<script setup>
  // No script logic needed; router handles navigation
</script>

<style scoped>
.app-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 20px;
}
.nav {
  background-color: #f8f9fa;
  padding: 10px 20px;
  border-radius: 5px;
  margin-bottom: 20px;
}
.nav-link {
  margin-right: 15px;
  text-decoration: none;
  color: #007bff;
  font-weight: 500;
}
.nav-link:hover {
  text-decoration: underline;
}
.content {
  min-height: calc(100vh - 100px);
}
@media (max-width: 768px) {
  .nav {
    text-align: center;
  }
  .nav-link {
    display: inline-block;
    margin: 5px 10px;
  }
}
</style>