import campaigns from '../content/analytics-campaigns.json';

type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
type Choice = 'accepted' | 'rejected';
type Consent = { choice: Choice; version: number; time: number };

const preference = 'deoreltgames-analytics';
const blockedSession = 'deoreltgames-analytics-storage-blocked';
const languageTransfer = 'deoreltgames-language-switch';
const day = 86_400_000;
const officialReferrers = new Set([
  'https://www.google.com', 'https://www.google.ru', 'https://yandex.ru', 'https://ya.ru',
  'https://www.youtube.com', 'https://www.tiktok.com', 'https://play.google.com', 'https://www.rustore.ru',
]);
const externalGoals = new Set(['google_play_click', 'rustore_click', 'social_click']);

function clearAnalyticsStorage(counter: number) {
  const keys = new Set([
    '_ym_metrika_enabled', '_ym_isad', '_ym_uid', '_ym_fa', '_ym_d', '_ym_ucs',
    'gdpr', '_ym_debug', '_ym_hostIndex', '_ym_sup_debug', 'is_gdpr', 'is_gdpr_b',
    'ymex', '_ym_hide_phones', '_ym_retryReqs', 'zz', '_ym_debugger_state', '_ym_turbo_uid',
    ...['lastHit', 'lsid', 'reqNum'].map((suffix) => `_ym${counter}_${suffix}`),
  ]);

  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (!keys.has(name) && !name.startsWith('_ym_visorc_')) continue;
    const paths = ['/', ...location.pathname.split('/').filter(Boolean).map((_, index, parts) => '/' + parts.slice(0, index + 1).join('/'))];
    for (const path of paths) {
      for (const variant of new Set([path, path.endsWith('/') ? path : path + '/'])) {
        const expired = `${name}=; Max-Age=0; Path=${variant}`;
        document.cookie = expired;
        document.cookie = `${expired}; Domain=${location.hostname}`;
      }
    }
  }

  for (const area of ['localStorage', 'sessionStorage'] as const) {
    try {
      for (const key of Object.keys(window[area])) {
        if (keys.has(key) || key.startsWith('_ym_visorc_')) window[area].removeItem(key);
      }
    } catch { /* Storage can be disabled. */ }
  }
}

function analyticsPage() {
  if (document.querySelector('meta[name="robots"][content="noindex"]')) return;
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) return;
  const page = new URL(new URL(canonical.href).pathname, location.origin);
  if (page.pathname !== location.pathname) return;
  const query = new URLSearchParams(location.search);
  for (const [key, value] of query) {
    // The SDK reads its debug switch from the address bar. Keep it out of the hit URL.
    if (key === '_ym_debug' && (value === '1' || value === '2') && query.getAll(key).length === 1) continue;
    const allowed = campaigns[key as keyof typeof campaigns];
    if (!allowed?.includes(value) || page.searchParams.has(key)) return;
    page.searchParams.set(key, value);
  }
  if (location.hash) return;
  return page.href;
}

function takeLanguageTransfer() {
  try {
    const raw = sessionStorage.getItem(languageTransfer);
    if (!raw) return false;
    sessionStorage.removeItem(languageTransfer);
    const visit = JSON.parse(raw);
    return visit.path === location.pathname && visit.lang === document.documentElement.lang &&
      Date.now() >= visit.time && Date.now() - visit.time < 30_000;
  } catch {
    return false;
  }
}

export function initAnalytics(panel: HTMLElement) {
  if (panel.dataset.initialized) return;
  panel.dataset.initialized = 'true';

  const counter = Number(panel.dataset.counter);
  const version = Number(panel.dataset.version);
  const lifetime = Number(panel.dataset.days) * day;
  const mock = panel.dataset.mode === 'mock';
  if (!mock && location.origin !== 'https://deoreltgames.ru') return;

  const browser = window as Window & { ym?: Metrika };
  const inline = panel.dataset.inline === 'true';
  const page = analyticsPage();
  let active = false;
  let ready = false;
  let script: HTMLScriptElement | undefined;
  let storageUnavailable = false;
  let stopped = false;
  let expiry: number | undefined;
  const languageChanged = takeLanguageTransfer() && consent()?.choice === 'accepted';

  function consent(): Consent | undefined {
    if (storageUnavailable) return;
    try { if (sessionStorage.getItem(blockedSession)) return; } catch { /* LocalStorage is the source of consent. */ }
    try {
      const raw = localStorage.getItem(preference);
      if (!raw) return;
      let entry: Consent | null;
      try { entry = JSON.parse(raw); } catch { entry = null; }
      if (entry && entry.version === version && Number.isFinite(entry.time) &&
        entry.time <= Date.now() && Date.now() - entry.time < lifetime &&
        (entry.choice === 'accepted' || entry.choice === 'rejected')) return entry;
      localStorage.removeItem(preference);
    } catch { storageUnavailable = true; }
  }

  function reachGoal(goal: string) {
    if (!active || !ready || analyticsPage() !== page || consent()?.choice !== 'accepted') return;
    browser.ym?.(counter, 'reachGoal', goal);
  }

  function start() {
    if (active || stopped || !page) return;
    active = true;
    const referrer = document.referrer ? new URL(document.referrer).origin : '';
    const source = referrer === location.origin || officialReferrers.has(referrer) ? referrer : '';
    const options = {
      ssr: true, defer: true, clickmap: false, webvisor: false, accurateTrackBounce: true,
      trackLinks: false, trackHash: false, ecommerce: false, disableYtm: true,
      sendTitle: false,
    };
    if (mock) {
      browser.ym = (...commands) => window.dispatchEvent(new CustomEvent('metrika:mock', { detail: commands }));
    } else {
      const queue: Metrika = (...args) => { (queue.a ??= []).push(args); };
      queue.l = Date.now();
      browser.ym = queue;
    }
    const initialized = () => {
      if (ready || !active || consent()?.choice !== 'accepted') return;
      ready = true;
      if (languageChanged) reachGoal('language_switch');
    };
    browser.ym(counter, 'init', options);
    // Keep the manual page view immediately after init in the SDK command queue.
    browser.ym(counter, 'hit', page, { referer: source });
    if (mock) {
      initialized();
    } else {
      script = document.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.addEventListener('load', initialized, { once: true });
      script.src = `https://mc.yandex.ru/metrika/tag.js?id=${counter}`;
      document.head.append(script);
    }
  }

  function apply() {
    const entry = consent();
    clearTimeout(expiry);
    if (active && entry?.choice !== 'accepted') {
      active = false;
      stopped = true;
      script?.remove();
      if (browser.ym?.a) browser.ym.a.length = 0;
      try {
        if (ready) browser.ym?.(counter, 'destruct');
      } finally {
        clearAnalyticsStorage(counter);
        if (!storageUnavailable) location.reload();
      }
      return;
    }
    panel.hidden = !inline && Boolean(entry);
    for (const status of panel.querySelectorAll<HTMLElement>('[data-current-choice]')) {
      status.hidden = status.dataset.currentChoice !== (entry?.choice ?? 'unset');
    }
    if (entry?.choice !== 'accepted') {
      try { sessionStorage.removeItem(languageTransfer); } catch { /* Storage can be disabled. */ }
    }
    if (entry) {
      expiry = window.setTimeout(apply, Math.min(entry.time + lifetime - Date.now(), 2_147_483_647));
      if (entry.choice === 'accepted') start();
    }
  }

  for (const button of panel.querySelectorAll<HTMLButtonElement>('button')) {
    button.addEventListener('click', () => {
      const restoreFocus = panel.contains(document.activeElement);
      const entry: Consent = { choice: button.value === 'accepted' ? 'accepted' : 'rejected', version, time: Date.now() };
      try {
        localStorage.setItem(preference, JSON.stringify(entry));
        storageUnavailable = false;
        try { sessionStorage.removeItem(blockedSession); } catch { /* The saved choice takes effect when storage is available. */ }
      } catch {
        storageUnavailable = true;
        if (entry.choice === 'rejected') {
          try { sessionStorage.setItem(blockedSession, '1'); } catch { /* No persistent storage is available. */ }
          try { localStorage.removeItem(preference); } catch { /* Storage can be disabled. */ }
        }
      }
      if (entry.choice === 'rejected' && !active) clearAnalyticsStorage(counter);
      apply();
      if (restoreFocus && panel.hidden) {
        const main = document.querySelector<HTMLElement>('#main');
        main?.setAttribute('tabindex', '-1');
        main?.focus({ preventScroll: true });
      }
    });
  }
  document.addEventListener('click', (event) => {
    if (event.defaultPrevented || !active || consent()?.choice !== 'accepted') return;
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href][data-goal]');
    const goal = link && link.dataset.goal;
    if (!link || !goal) return;
    if (externalGoals.has(goal)) reachGoal(goal);
    if (goal === 'language_switch' && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
      try {
        sessionStorage.setItem(languageTransfer, JSON.stringify({
          path: new URL(link.href).pathname, lang: link.hreflang, time: Date.now(),
        }));
      } catch { /* Navigation still works. */ }
    }
  });
  window.addEventListener('storage', (event) => {
    if (event.key === preference || event.key === null) apply();
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) apply();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && active && consent()?.choice !== 'accepted') apply();
  });
  if (consent()?.choice !== 'accepted') clearAnalyticsStorage(counter);
  apply();
}
