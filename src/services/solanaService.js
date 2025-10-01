// src/services/solanaService.js
   // Modular service for fetching Solana wallet data.
   // Uses Netlify proxy (/api/helius) for Helius API calls (balances/transactions) to hide API key.
   // Uses Helius RPC for staking to avoid 403 errors from public RPC.
   // GoPlus for risk indicators.
   // Returns partial data if calls fail.
   // Usage: import and call fetchWalletData(address).

   import axios from 'axios';
   import { Connection, PublicKey, StakeProgram } from '@solana/web3.js';

   const HELIUS_BASE = '/api/helius'; // Netlify proxy path
   const GOPLUS_BASE = 'https://api.gopluslabs.io/api/v1';
   const SOLANA_RPC = import.meta.env.VITE_SOLANA_RPC; // Helius RPC

   export async function fetchWalletData(address) {
     let partialData = false;
     const errors = [];

     try {
       // Validate address strictly
       let publicKey;
       try {
         publicKey = new PublicKey(address);
         if (!PublicKey.isOnCurve(publicKey.toBytes())) {
           throw new Error('Invalid Solana public key: not on curve');
         }
       } catch (error) {
         throw new Error(`Invalid Solana address: ${error.message}`);
       }

       // Initialize connection with Helius RPC
       const connection = new Connection(SOLANA_RPC, { commitment: 'confirmed' });

       // Fetch balances and tokens via proxy
       let balances = { nativeBalance: 0, tokens: [] };
       try {
         balances = await proxyHelius(`/v0/addresses/${address}/balances`);
       } catch (error) {
         console.warn('Helius balances failed:', error.message, error.response?.data);
         partialData = true;
         errors.push(`Balances: ${error.message}`);
       }

       // Fetch recent transactions via proxy
       let txns = [];
       try {
         txns = await proxyHelius(`/v0/addresses/${address}/transactions`, { limit: 100 });
       } catch (error) {
         console.warn('Failed to fetch transactions:', error.message, error.response?.data);
         partialData = true;
         errors.push(`Transactions: ${error.message}`);
       }

       // Fetch staking data via Helius RPC
       let stakeAccounts = [];
       try {
         const accounts = await withRetry(() =>
           connection.getProgramAccounts(StakeProgram.programId, {
             filters: [
               { dataSize: 200 },
               {
                 memcmp: {
                   offset: 44,
                   bytes: address,
                 },
               },
             ],
           })
         );
         stakeAccounts = accounts.map(account => ({
           account: account.pubkey.toString(),
           lamports: account.account.lamports,
           validatorVoteAddress: account.account.data.parsed?.info?.stake?.delegation?.voter || 'unknown',
         }));
       } catch (error) {
         console.warn('Failed to fetch stake accounts:', error.message);
         partialData = true;
         errors.push(`Staking: ${error.message}`);
       }

       // Fetch risk indicators from GoPlus
       let goplusData = {};
       try {
         const goplusResponse = await axios.get(`${GOPLUS_BASE}/address_security/${address}?network=solana`, {
           timeout: 10000,
         });
         goplusData = goplusResponse.data.result || {};
       } catch (error) {
         console.warn('Failed to fetch GoPlus data:', error.message);
         partialData = true;
         errors.push(`GoPlus: ${error.message}`);
       }

       // Compile raw data
       const data = {
         balances,
         txns,
         stakeAccounts,
         goplus: goplusData,
         firstTxnTimestamp: txns.length > 0 ? txns[txns.length - 1].timestamp : Date.now() / 1000,
         partialData,
       };

       if (partialData) {
         console.warn('Returning partial data due to errors:', errors);
       }

       return data;
     } catch (error) {
       console.error('Error fetching wallet data:', {
         message: error.message,
         status: error.response?.status,
         details: error.response?.data?.details,
       });
       throw new Error(
         `Failed to fetch wallet data: ${errors.join('; ') || error.message || 'Unknown error'}`
       );
     }
   }

   // Helper: Proxy Helius calls via Netlify function
   async function proxyHelius(endpoint, params = {}) {
     try {
       const response = await axios.get(HELIUS_BASE, {
         params: {
           endpoint,
           params: JSON.stringify(params),
         },
         timeout: 10000,
       });
       return response.data;
     } catch (error) {
       console.error('Proxy request failed:', {
         endpoint,
         status: error.response?.status,
         data: error.response?.data,
       });
       throw error;
     }
   }

   // Helper: Retry RPC calls
   async function withRetry(fn, retries = 3, delay = 1000) {
     for (let i = 0; i < retries; i++) {
       try {
         return await fn();
       } catch (error) {
         if (i === retries - 1) throw error;
         console.warn(`Retry ${i + 1}/${retries} failed: ${error.message}`);
         await new Promise(resolve => setTimeout(resolve, delay));
       }
     }
   }