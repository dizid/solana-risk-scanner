// src/main.js
// Entry point for the Vue 3 app.
// Initializes Vue, mounts the app, and sets up routing.
// Kept minimal to ensure modularity and maintainability.

import { createApp } from 'vue';
import App from './App.vue';
import router from './router';


// Create and mount the app with router
const app = createApp(App);
app.use(router);
app.mount('#app');
