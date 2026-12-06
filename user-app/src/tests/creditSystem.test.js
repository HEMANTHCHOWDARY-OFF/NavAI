/**
 * NavAI Strict Credit Usage & Subscription System Test Suite
 * 
 * Verifies all business rules, tier entitlements, 7-day & 24-hour resets,
 * non-accumulation of unused credits, atomic deductions, concurrency safety,
 * plan expirations, and immutable transaction ledger tracking.
 */

import {
  FREE_BASE_CREDITS,
  PAID_BASE_CREDITS,
  PAID_CREDIT_MULTIPLIER,
  FREE_RESET_DAYS,
  PAID_RESET_HOURS,
  SPIRIT_DURATION_DAYS,
  PRO_DURATION_DAYS,
  PREMIUM_DURATION_DAYS,
  CREDIT_COSTS,
  SUBSCRIPTION_PLANS,
  getPlanDetails,
} from '../config/creditConfig.js';
import { creditService } from '../services/creditService.js';

// Mock localStorage for Node test environment
if (typeof localStorage === 'undefined') {
  const store = {};
  global.localStorage = {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { Object.keys(store).forEach(k => delete store[k]); },
  };
}

let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    failedTests++;
    throw new Error(message);
  } else {
    console.log(`✓ PASSED: ${message}`);
    passedTests++;
  }
}

async function runTestSuite() {
  console.log('\n======================================================');
  console.log('🚀 RUNNING NAVAI STRICT CREDIT SYSTEM TEST SUITE');
  console.log('======================================================\n');

  localStorage.clear();

  // -------------------------------------------------------------------
  // TEST 1: Central Configuration Integrity
  // -------------------------------------------------------------------
  console.log('--- TEST GROUP 1: Central Configuration ---');
  assert(FREE_BASE_CREDITS === 100, 'FREE_BASE_CREDITS is configured to 100');
  assert(PAID_CREDIT_MULTIPLIER === 5, 'PAID_CREDIT_MULTIPLIER is configured to 5');
  assert(PAID_BASE_CREDITS === 500, 'PAID_BASE_CREDITS is 5x FREE_BASE_CREDITS (500)');
  assert(FREE_RESET_DAYS === 7, 'FREE_RESET_DAYS is 7 days');
  assert(PAID_RESET_HOURS === 24, 'PAID_RESET_HOURS is 24 hours');
  assert(SPIRIT_DURATION_DAYS === 12, 'SPIRIT_DURATION_DAYS is 12 days');
  assert(PRO_DURATION_DAYS === 30, 'PRO_DURATION_DAYS is 30 days');
  assert(PREMIUM_DURATION_DAYS === 90, 'PREMIUM_DURATION_DAYS is 90 days');
  assert(
    CREDIT_COSTS.AI_INTERVIEW === 2 * CREDIT_COSTS.QUESTION_GENERATOR,
    'AI Interview : Question Generator ratio is exactly 2:1 (100 : 50)'
  );
  assert(
    CREDIT_COSTS.AI_INTERVIEW === 2 * CREDIT_COSTS.RESUME_SCREENING,
    'AI Interview : Resume Screening ratio is exactly 2:1 (100 : 50)'
  );

  // -------------------------------------------------------------------
  // TEST 2: Free Tier Initialization & Grant
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 2: Free Tier Initialization ---');
  const userId = 'user_test_free_123';
  const state = await creditService.getUserCredits(userId);
  assert(state.plan_type === 'FREE', 'New user starts with Free plan');
  assert(state.credits_remaining === 100, 'New user receives 100 initial free credits');
  assert(state.credit_limit === 100, 'Free tier credit limit is 100');

  // Verify INITIAL_GRANT logged in ledger
  const initialLedger = await creditService.getCreditLedger(userId);
  assert(initialLedger.length >= 1, 'Initial grant recorded in transaction ledger');
  assert(initialLedger[0].transaction_type === 'INITIAL_GRANT', 'Ledger record type is INITIAL_GRANT');
  assert(initialLedger[0].balance_after === 100, 'Ledger balance after is 100');

  // -------------------------------------------------------------------
  // TEST 3: Free Tier Single AI Interview Restriction
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 3: AI Interview Single Use Restriction ---');
  // First interview should succeed
  const interviewRes1 = await creditService.consumeCredits('AI_INTERVIEW', { interviewType: 'Technical' }, userId);
  assert(interviewRes1.success === true, 'First AI Interview successfully starts');
  assert(interviewRes1.creditsDeducted === 100, 'AI Interview deducted 100 credits');
  assert(interviewRes1.creditsRemaining === 0, 'User has 0 remaining credits');

  // Second interview must be blocked with INSUFFICIENT_CREDITS
  const interviewRes2 = await creditService.consumeCredits('AI_INTERVIEW', { interviewType: 'Technical' }, userId);
  assert(interviewRes2.success === false, 'Second AI Interview is strictly rejected');
  assert(interviewRes2.code === 'INSUFFICIENT_CREDITS', 'Returns INSUFFICIENT_CREDITS error code');
  assert(interviewRes2.remaining === 0, 'Reports 0 remaining credits');
  assert(interviewRes2.required === 100, 'Reports 100 required credits');

  // Other features must also be blocked
  const screeningRes = await creditService.consumeCredits('RESUME_SCREENING', {}, userId);
  assert(screeningRes.success === false, 'Resume Screening rejected due to 0 balance');

  // -------------------------------------------------------------------
  // TEST 4: Free Tier 7-Day Controlled Reset (No Accumulation)
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 4: 7-Day Reset & Non-Accumulation ---');
  // Scenario A: User at 0 credits after 7 days resets to 100
  const stateRaw = JSON.parse(localStorage.getItem(`navai_server_credits_state_${userId}`));
  // Fast forward past reset date
  stateRaw.next_credit_reset_at = new Date(Date.now() - 1000).toISOString();
  localStorage.setItem(`navai_server_credits_state_${userId}`, JSON.stringify(stateRaw));

  const afterResetState = await creditService.getUserCredits(userId);
  assert(afterResetState.credits_remaining === 100, 'Credits reset to 100 after 7-day period');

  // Scenario B: User with 60 credits remaining resets to 100, NOT 160
  // Consume 40 credits (e.g. resume builder + partial)
  // Let's set balance directly to 60 to test non-accumulation
  const stateB = JSON.parse(localStorage.getItem(`navai_server_credits_state_${userId}`));
  stateB.credits_remaining = 60;
  stateB.next_credit_reset_at = new Date(Date.now() - 1000).toISOString(); // trigger reset
  localStorage.setItem(`navai_server_credits_state_${userId}`, JSON.stringify(stateB));

  const afterResetStateB = await creditService.getUserCredits(userId);
  assert(afterResetStateB.credits_remaining === 100, 'Unused credits do NOT accumulate (60 resets to 100, not 160)');

  // -------------------------------------------------------------------
  // TEST 5: Paid Plan Upgrade (₹39 Starter - 12 Days, 500 Credits)
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 5: ₹39 Starter Plan Purchase ---');
  const paidUser = 'user_starter_456';
  await creditService.getUserCredits(paidUser);

  const purchaseRes = await creditService.purchasePlan('STARTER_39', { method: 'upi', amount: 9999 }, paidUser);
  assert(purchaseRes.success === true, 'Successfully purchased ₹39 Starter plan');
  assert(purchaseRes.data.price_inr === 39, 'Server/config enforces ₹39 price regardless of client metadata');

  const starterState = await creditService.getUserCredits(paidUser);
  assert(starterState.plan_type === 'STARTER_39', 'Plan type updated to STARTER_39');
  assert(starterState.subscription_status === 'ACTIVE', 'Subscription status is ACTIVE');
  assert(starterState.credits_remaining === 500, 'Paid user receives 500 credits');
  assert(starterState.credit_limit === 500, 'Paid user credit limit is 500');
  assert(starterState.subscription_expires_at !== null, 'Subscription expiration date is set');

  // Verify 12 days duration
  const expDiffDays = Math.round(
    (new Date(starterState.subscription_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  assert(expDiffDays === 12, 'Starter plan duration is strictly 12 days');

  // Verify duplicate activation of same active plan is prevented
  let duplicateBlocked = false;
  try {
    await creditService.purchasePlan('STARTER_39', { method: 'upi' }, paidUser);
  } catch (err) {
    duplicateBlocked = err.message.includes('already active');
  }
  assert(duplicateBlocked === true, 'Duplicate activation of active Starter plan is prevented');

  // -------------------------------------------------------------------
  // TEST 6: Paid Plan 24-Hour Reset & Non-Accumulation
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 6: Paid Plan 24-Hour Reset ---');
  // Consume 300 credits
  await creditService.consumeCredits('AI_INTERVIEW', {}, paidUser); // -100 (400)
  await creditService.consumeCredits('AI_INTERVIEW', {}, paidUser); // -100 (300)
  await creditService.consumeCredits('AI_INTERVIEW', {}, paidUser); // -100 (200)

  const consumedState = await creditService.getUserCredits(paidUser);
  assert(consumedState.credits_remaining === 200, 'User consumed 300 credits, 200 remaining');

  // Trigger 24-hour reset
  const paidRaw = JSON.parse(localStorage.getItem(`navai_server_credits_state_${paidUser}`));
  paidRaw.next_credit_reset_at = new Date(Date.now() - 1000).toISOString();
  localStorage.setItem(`navai_server_credits_state_${paidUser}`, JSON.stringify(paidRaw));

  const resetPaidState = await creditService.getUserCredits(paidUser);
  assert(resetPaidState.credits_remaining === 500, 'Paid credits reset to 500 (200 + 500 does NOT become 700)');

  // -------------------------------------------------------------------
  // TEST 7: Paid Plan Expiration Fallback
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 7: Paid Plan Expiration ---');
  // Simulate 12 days passing by setting expiration to the past
  const expRaw = JSON.parse(localStorage.getItem(`navai_server_credits_state_${paidUser}`));
  expRaw.subscription_expires_at = new Date(Date.now() - 1000).toISOString();
  localStorage.setItem(`navai_server_credits_state_${paidUser}`, JSON.stringify(expRaw));

  const expiredState = await creditService.getUserCredits(paidUser);
  assert(expiredState.plan_type === 'FREE', 'Expired user falls back to FREE plan');
  assert(expiredState.subscription_status === 'EXPIRED', 'Subscription status is EXPIRED');
  assert(expiredState.credit_limit === 100, 'Credit limit returns to 100 Free credits');
  assert(expiredState.credits_remaining === 100, 'Usable allowance returns to Free base credits (100)');

  // -------------------------------------------------------------------
  // TEST 8: ₹69 Pro and ₹99 Premium Plans Durations
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 8: Pro (30d) and Premium (90d) Durations ---');
  const proUser = 'user_pro_789';
  const proPurchase = await creditService.purchasePlan('PRO_69', {}, proUser);
  assert(proPurchase.data.price_inr === 69, 'Pro plan enforces ₹69 price');
  const proState = await creditService.getUserCredits(proUser);
  const proDays = Math.round(
    (new Date(proState.subscription_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  assert(proDays === 30, 'Pro 69 plan duration is strictly 30 days');

  const premUser = 'user_prem_999';
  const premPurchase = await creditService.purchasePlan('PREMIUM_99', {}, premUser);
  assert(premPurchase.data.price_inr === 99, 'Premium plan enforces ₹99 price');
  const premState = await creditService.getUserCredits(premUser);
  const premDays = Math.round(
    (new Date(premState.subscription_expires_at).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  assert(premDays === 90, '₹99 Premium plan duration is strictly 90 days');

  // -------------------------------------------------------------------
  // TEST 9: Concurrency & Double-Spend Protection
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 9: Concurrency & Double-Spend Protection ---');
  const concUser = 'user_concurrent_111';
  await creditService.getUserCredits(concUser); // balance: 100

  // Fire two simultaneous requests for 100-credit AI Interview
  const [resA, resB] = await Promise.all([
    creditService.consumeCredits('AI_INTERVIEW', { req: 'A' }, concUser),
    creditService.consumeCredits('AI_INTERVIEW', { req: 'B' }, concUser),
  ]);

  const onePassed = (resA.success && !resB.success) || (!resA.success && resB.success);
  assert(onePassed, 'Only ONE of two concurrent 100-credit requests succeeded');
  const finalConcState = await creditService.getUserCredits(concUser);
  assert(finalConcState.credits_remaining === 0, 'Final balance is 0, double-spend prevented');

  // -------------------------------------------------------------------
  // TEST 10: Server-Determined Feature Cost Validation
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 10: Server-Determined Feature Costs ---');
  const testCostsUser = 'user_costs_222';
  await creditService.getUserCredits(testCostsUser); // balance 100

  // Resume Screening should deduct 50
  const screenDeduct = await creditService.consumeCredits('RESUME_SCREENING', {}, testCostsUser);
  assert(screenDeduct.creditsDeducted === 50, 'Resume screening strictly consumes 50 credits');
  assert(screenDeduct.creditsRemaining === 50, 'Remaining balance is 50');

  // Resume Builder AI Enhance should deduct only 10 credits
  const builderDeduct = await creditService.consumeCredits('RESUME_BUILDER', { action: 'enhance_summary' }, testCostsUser);
  assert(builderDeduct.creditsDeducted === 10, 'Resume builder AI enhance strictly consumes 10 credits');
  assert(builderDeduct.creditsRemaining === 40, 'Remaining balance after AI enhance is 40');

  // Question generator should be rejected because 50 > 40
  const qDeductFailed = await creditService.consumeCredits('QUESTION_GENERATOR', {}, testCostsUser);
  assert(qDeductFailed.success === false, 'Question generator blocked due to insufficient credits (needs 50, has 40)');

  // -------------------------------------------------------------------
  // TEST 11: Transaction Ledger Integrity
  // -------------------------------------------------------------------
  console.log('\n--- TEST GROUP 11: Transaction Ledger Audit ---');
  const auditLedger = await creditService.getCreditLedger(testCostsUser);
  assert(auditLedger.length === 3, 'Audit ledger recorded exactly 3 transactions');
  assert(auditLedger[0].transaction_type === 'FEATURE_USAGE', 'Latest transaction is FEATURE_USAGE');
  assert(auditLedger[0].balance_before === 50 && auditLedger[0].balance_after === 40, 'Transaction correctly tracks before and after balances');

  console.log('\n======================================================');
  console.log(`🎉 ALL TESTS COMPLETED: ${passedTests} Passed, ${failedTests} Failed`);
  console.log('======================================================\n');
}

runTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
