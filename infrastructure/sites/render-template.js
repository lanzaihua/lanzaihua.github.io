// This function is compiled with the existing browser renderers inside its scope.
export function renderNotebook(document, location, accountState, cloudRev) {
  const noop = () => {};
  const window = {
    __NOTEBOOK_SITE__: { account: '', cloudRev },
    __SITES_SERVER_RENDER__: true,
    __PAGES__: true,
    __SEED__: notebookSeed,
    __BANKS__: notebookBankPreview,
    __NOTEBOOK_BANK_COUNTS__: notebookBankCounts,
    __FINAL_PLAN_KNOWLEDGE__: notebookPlanKnowledge,
    __BANK_SOURCE__: 'server',
    __SHORTLINK_API_BASE__: '/api',
    marked,
    temml,
    addEventListener: noop,
    scrollTo: noop
  };
  const localStorage = { getItem: () => null, setItem: noop, removeItem: noop };
  const navigator = {};
  const console = { log: noop, warn: noop, error: noop };
  const history = { replaceState: noop };
  const setTimeout = noop, clearTimeout = noop, setInterval = noop;
  // __SITE_APP_SOURCE__

  if (accountState) {
    window.__NOTEBOOK_COUNTS__ = accountState.counts;
    state = migrateState({
      ...state, ...accountState,
      prefs: { ...state.prefs, ...accountState.prefs },
      finalExam: { ...state.finalExam, ...accountState.finalExam }
    });
  }
  parseHash();
  render();
}
