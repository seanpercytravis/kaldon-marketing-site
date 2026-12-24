const campaignDisplayEnd = Date.parse('2027-01-02T08:00:00Z'); // Jan 1, inclusive, Pacific time

export function campaignDisplayActive(now = Date.now()) {
  return now < campaignDisplayEnd;
}

// The app owns offer availability and the analysis allowance. No account or
// billing data is needed for this public query.
export async function fetchLockInTerms(fetchOffer = fetch) {
  try {
    const response = await fetchOffer('https://app.kaldon.io/api/trpc/billing.scaleLockInOffer', {
      credentials: 'omit',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const body = await response.json();
    const terms = body?.result?.data?.json;
    if (!Number.isSafeInteger(terms?.monthlyAnalyses) || terms.monthlyAnalyses <= 0 ||
        typeof terms.overageDescription !== 'string' || !terms.overageDescription.trim() ||
        typeof terms.postAnalysisDescription !== 'string' || !terms.postAnalysisDescription.trim()) return null;
    return {
      monthlyAnalyses: terms.monthlyAnalyses,
      overageDescription: terms.overageDescription,
      postAnalysisDescription: terms.postAnalysisDescription,
    };
  } catch {
    return null;
  }
}
