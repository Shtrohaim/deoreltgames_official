export const metrika = {
  id: 114820504,
  publicationAllowed: true,
  policyEffectiveDate: '2026-12-02',
  consentVersion: 2,
  consentDays: 180,
} as const;

const policies = import.meta.glob<string>('/docs/metrika/{privacy,cookies}.{ru,en}.html', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const policiesReady = Object.keys(policies).length === 4 && Object.values(policies).every((policy) =>
  policy.includes('{{effective_date}}') && !/\[(?:До публикации|Before publication)/.test(policy));
const date = new Date(metrika.policyEffectiveDate);
export const liveAnalytics = import.meta.env.PROD && metrika.publicationAllowed && policiesReady &&
  Number.isFinite(date.getTime()) && date.getTime() <= Date.now() && date.toISOString().slice(0, 10) === metrika.policyEffectiveDate;
const mockAnalytics = import.meta.env.METRIKA_MOCK === 'true' ||
  (import.meta.env.DEV && import.meta.env.METRIKA_MOCK !== 'false');
export const analyticsMode = mockAnalytics ? 'mock' : liveAnalytics ? 'live' : undefined;

export function sitePolicy(doc: 'privacy' | 'cookies', lang: 'ru' | 'en') {
  if (!analyticsMode) return;
  const policy = policies[`/docs/metrika/${doc}.${lang}.html`]?.trim();
  const effectiveDate = liveAnalytics
    ? date.toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', { dateStyle: 'long', timeZone: 'UTC' })
    : (lang === 'ru' ? 'будет указана при публикации' : 'to be set at publication');
  return policy?.replaceAll('{{effective_date}}', effectiveDate);
}
