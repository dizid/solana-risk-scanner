// src/services/scoringService.js
// Modular service for calculating risk and reputation scores based on metrics.
// Inputs raw data from solanaService, outputs scores (0-100).
// Logic: Weighted sum, normalized. Customizable weights.
// Usage: import and call calculateScores(rawData).

export function calculateScores(data) {
  const { txns, stakeAccounts, goplus, firstTxnTimestamp, balances } = data;

  // Risk Metrics (higher = higher risk, 0-100)
  let riskScore = 0;

  // Blacklist/Malicious (Weight: 30%)
  if (goplus.malicious_address === '1' || goplus.phishing_activities === '1') {
    riskScore += 30;
  }

  // Transaction Velocity Anomalies (Weight: 20%) - txns per day
  const walletAgeDays = (Date.now() / 1000 - firstTxnTimestamp) / (24 * 3600) || 1;
  const txnVelocity = txns.length / walletAgeDays;
  if (txnVelocity > 10) riskScore += 20;  // Threshold: >10/day high

  // Failed Transaction Rate (Weight: 15%)
  const failedTxns = txns.filter(txn => txn.result !== 'success').length;  // Helius has 'result' field
  const failedRate = failedTxns / txns.length || 0;
  if (failedRate > 0.2) riskScore += 15;

  // Token Diversity/Rug Exposure (Weight: 15%) - Too many low-value tokens
  const tokenCount = balances.tokens?.length || 0;
  if (tokenCount > 50) riskScore += 15;  // Arbitrary threshold for proto

  // Wallet Age/Dormancy (Weight: 10%) - New wallets riskier
  if (walletAgeDays < 30) riskScore += 10;

  // Cross-Chain/Bridge Activity (Weight: 10%) - Check for Wormhole program
  const bridgeTxns = txns.filter(txn => txn.instructions.some(inst => inst.programId === 'wormDTUJ6AWPNvk59vGQbDvGJmqbDTdgWgAqcLBCg4')) .length;
  if (bridgeTxns > 5) riskScore += 10;

  riskScore = Math.min(riskScore, 100);  // Cap

  // Reputation Metrics (higher = better rep, 0-100)
  let repScore = 50;  // Baseline

  // Staking Participation (Weight: 25%)
  const stakedAmount = stakeAccounts.reduce((sum, acc) => sum + acc.lamports / 1e9, 0);  // SOL staked
  if (stakedAmount > 10) repScore += 25;

  // Transaction Volume/Consistency (Weight: 25%)
  const totalVolume = txns.reduce((sum, txn) => sum + (txn.nativeTransfers?.[0]?.amount / 1e9 || 0), 0);
  if (totalVolume > 100) repScore += 25;

  // Governance Involvement (Weight: 20%) - Check Realms program ID
  const govTxns = txns.filter(txn => txn.instructions.some(inst => inst.programId === 'GovER5Lthms3bLBqWub97yVrMmEogzX7xNjdXpPPCVZw')).length;
  if (govTxns > 0) repScore += 20;

  // Liquidity Provision (Weight: 15%) - Check Raydium program
  const lpTxns = txns.filter(txn => txn.instructions.some(inst => inst.programId === '675kPX9MHTjS2zt1qfr1NYhuzeGf4MSV3LZ5Ng2MJz')).length;
  if (lpTxns > 0) repScore += 15;

  // Social/External (Weight: 15%) - Skip for proto, or add later with X integration

  repScore = Math.min(repScore, 100);  // Cap

  return { riskScore, repScore };
}