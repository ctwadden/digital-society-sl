// Small, dependency-free handoff imported by the clinic only on a city run.
export const CITY_KEY = 'lanternline.city.v1';
export const PENDING_KEY = CITY_KEY + '.pending';

export function reportJob({visitId, checksMet, checksTotal, cablesUsed, failedTests,
  randomChanges, observedBeforeFix, completedAt}) {
  const result = {visitId, checksMet, checksTotal, cablesUsed, failedTests,
    randomChanges, observedBeforeFix, completedAt};
  // Let the caller report a storage failure before leaving the clinic.
  globalThis.localStorage.setItem(PENDING_KEY, JSON.stringify(result));
}

export function cityReturnUrl() {
  return '../city/index.html?return=1';
}
