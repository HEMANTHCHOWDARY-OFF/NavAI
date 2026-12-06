import assert from 'node:assert/strict';

// Mock browser globals for Node test environment
if (typeof window === 'undefined') {
  global.window = { location: { search: '' } };
}
if (typeof sessionStorage === 'undefined') {
  const sStore = {};
  global.sessionStorage = {
    getItem: (k) => (k in sStore ? sStore[k] : null),
    setItem: (k, v) => { sStore[k] = String(v); },
    removeItem: (k) => { delete sStore[k]; },
  };
}

const { queryClient, queryKeys, CACHE_POLICIES, clearAllUserQueryCache } = await import('../lib/queryClient.js');
const { useUIStateStore } = await import('../stores/uiStateStore.js');

console.log('Running NavAI State Preservation & Query Cache Verification...');

// 1. Deduplication of simultaneous identical queries
let fetchCount = 0;
const keyA = queryKeys.supportTickets('user-1');
const fetcher = async () => {
  fetchCount += 1;
  await new Promise((r) => setTimeout(r, 20));
  return [{ id: 'TKT-1' }];
};

const [res1, res2] = await Promise.all([
  queryClient.fetchQuery({ queryKey: keyA, queryFn: fetcher, staleTime: CACHE_POLICIES.STANDARD.staleTime }),
  queryClient.fetchQuery({ queryKey: keyA, queryFn: fetcher, staleTime: CACHE_POLICIES.STANDARD.staleTime }),
]);
assert.equal(fetchCount, 1, 'Simultaneous identical queries must be deduplicated');
assert.deepEqual(res1, res2);

// 2. Fresh cache reuse on revisit
const res3 = await queryClient.ensureQueryData({
  queryKey: keyA,
  queryFn: fetcher,
  staleTime: CACHE_POLICIES.STANDARD.staleTime,
});
assert.equal(fetchCount, 1, 'Fresh cached query must not trigger a new network fetch');
assert.deepEqual(res3, [{ id: 'TKT-1' }]);

// 3. User isolation & cache clearing on logout / account switch
const keyB = queryKeys.supportTickets('user-2');
assert.notDeepEqual(keyA, keyB, 'Query keys must be isolated by userId');
await clearAllUserQueryCache();
assert.equal(queryClient.getQueryData(keyA), undefined, 'Cache must be cleared on logout/account switch');

// 4. Zustand UI state preservation & account switch reset
const store = useUIStateStore.getState();
store.setActiveUserId('user-1');
store.setActiveSection('support');
store.saveScrollPosition('support', 420);
store.updateMainContent({ supportSubject: 'Billing question', expandedFaq: 2 });

assert.equal(useUIStateStore.getState().activeSection, 'support');
assert.equal(useUIStateStore.getState().getScrollPosition('support'), 420);
assert.equal(useUIStateStore.getState().mainContent.supportSubject, 'Billing question');
assert.equal(useUIStateStore.getState().mainContent.expandedFaq, 2);
assert.ok(useUIStateStore.getState().visitedSections.includes('support'));

// Switching to another user resets user-scoped UI state
useUIStateStore.getState().setActiveUserId('user-2');
assert.equal(useUIStateStore.getState().activeSection, 'home');
assert.equal(useUIStateStore.getState().mainContent.supportSubject, '');
assert.equal(useUIStateStore.getState().getScrollPosition('support'), 0);

console.log('All State Preservation & Query Cache tests passed (4/4).');
