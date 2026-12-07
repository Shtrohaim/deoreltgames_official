export const langs = ['ru', 'en'] as const;
export type Lang = (typeof langs)[number];
export type Localized = Record<Lang, string>;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Page link with base path and language prefix. `path` starts and ends with "/". */
export function href(lang: Lang, path = '/'): string {
  return `${base}${lang === 'en' ? '/en' : ''}${path}`;
}

/** Link to a file in /public (not language-specific). */
export function asset(path: string): string {
  return `${base}${path}`;
}

export const t = {
  ru: {
    meta: {
      description: 'Официальный сайт разработчика игр DeorelTGames. Hard Cooking Simulator, проекты и новости.',
    },
    nav: { home: 'Главная', games: 'Игры', news: 'Новости', about: 'Обо мне', contacts: 'Контакты' },
    langSwitch: 'EN',
    langSwitchLabel: 'English version',
    hero: {
      lead: 'Я разработчик игр и работаю под псевдонимом DeorelTGames.',
      ctaGames: 'Мои игры',
    },
    games: {
      title: 'Игры',
      more: 'Подробнее',
      dlcBadge: 'Дополнение',
    },
    about: {
      title: 'Обо мне',
      text: 'Моя игра Hard Cooking Simulator вышла в Google Play вместе с дополнением «Проделки Полти». Трейлерами и роликами о разработке я делюсь на YouTube и в TikTok.',
    },
    contacts: {
      title: 'Контакты',
      lead: 'Вопросы, предложения о сотрудничестве или отзыв об игре — пишите мне.',
      email: 'Почта',
    },
    stores: {
      rustore: 'Скачать в RuStore',
      'google-play': 'Скачать в Google Play',
      soon: 'скоро',
    },
    game: {
      back: 'Все игры',
      trailer: 'Трейлер',
      screenshots: 'Скриншоты',
      screenshotsSoon: 'Скриншоты скоро появятся',
      dlcTitle: 'Дополнение',
      dlcTrailerAbove: 'Трейлер дополнения — выше.',
      otherVideos: 'Ещё видео',
      inRussian: 'На русском',
      play: 'Смотреть видео',
      shots: { prev: 'Предыдущий скриншот', next: 'Следующий скриншот', close: 'Закрыть', open: 'Открыть скриншот' },
      close: 'Закрыть',
    },
    news: {
      title: 'Новости',
      lead: 'Новые игры, обновления и дополнения.',
      toGame: 'К странице игры',
      date: (d: string) => new Date(d).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    },
    legal: {
      title: 'Документы',
      lead: 'Политики конфиденциальности и другие документы по играм.',
      privacy: 'Политика конфиденциальности',
      terms: 'Условия использования',
      effectiveDate: 'Дата вступления в силу',
      sitePrivacy: 'Политика конфиденциальности сайта',
      site: 'Сайт',
      consent: 'Согласие на обработку персональных данных',
      'delete-data': 'Как удалить свои данные',
      links: {
        terms: 'Условия использования',
        privacy: 'Политика конфиденциальности',
        consent: 'Согласие на обработку данных',
        'delete-data': 'Удаление данных',
      },
      ruOnly: 'Документ доступен только на русском языке.',
      backToGame: 'К странице игры',
      previousVersions: 'Предыдущие версии',
      version: (n: number) => `Версия ${n}`,
      inEffectUntil: (n: number, date: string) => `Версия ${n}, действовала до ${date}`,
      currentVersion: 'Действующая версия',
    },
    footer: { docs: 'Документы' },
  },
  en: {
    meta: {
      description: 'The official site of game developer DeorelTGames. Explore Hard Cooking Simulator, projects and news.',
    },
    nav: { home: 'Home', games: 'Games', news: 'News', about: 'About', contacts: 'Contact' },
    langSwitch: 'RU',
    langSwitchLabel: 'Русская версия',
    hero: {
      lead: 'I’m a game developer working under the alias DeorelTGames.',
      ctaGames: 'My games',
    },
    games: {
      title: 'Games',
      more: 'Learn more',
      dlcBadge: 'Expansion',
    },
    about: {
      title: 'About me',
      text: 'My game Hard Cooking Simulator launched on Google Play with the Polti’s Tricks expansion. I share trailers and videos about development on YouTube and TikTok.',
    },
    contacts: {
      title: 'Contact',
      lead: 'Questions, partnership offers or feedback about my games — drop me a line.',
      email: 'Email',
    },
    stores: {
      rustore: 'Get it on RuStore',
      'google-play': 'Get it on Google Play',
      soon: 'coming soon',
    },
    game: {
      back: 'All games',
      trailer: 'Trailer',
      screenshots: 'Screenshots',
      screenshotsSoon: 'Screenshots coming soon',
      dlcTitle: 'Expansion',
      dlcTrailerAbove: 'The expansion trailer is above.',
      otherVideos: 'More videos',
      inRussian: 'In Russian',
      play: 'Play video',
      shots: { prev: 'Previous screenshot', next: 'Next screenshot', close: 'Close', open: 'Open screenshot' },
      close: 'Close',
    },
    news: {
      title: 'News',
      lead: 'New games, updates and expansions.',
      toGame: 'Go to the game',
      date: (d: string) => new Date(d).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }),
    },
    legal: {
      title: 'Legal',
      lead: 'Privacy policies and other documents for each game.',
      privacy: 'Privacy Policy',
      terms: 'Terms of Service',
      effectiveDate: 'Effective date',
      sitePrivacy: 'Website Privacy Policy',
      site: 'Website',
      consent: 'Consent to Personal Data Processing',
      'delete-data': 'How to delete your data',
      links: {
        terms: 'Terms of Service',
        privacy: 'Privacy Policy',
        consent: 'Consent to data processing',
        'delete-data': 'Data deletion',
      },
      ruOnly: 'This document is available in Russian only.',
      backToGame: 'Back to the game',
      previousVersions: 'Previous versions',
      version: (n: number) => `Version ${n}`,
      inEffectUntil: (n: number, date: string) => `Version ${n}, in effect until ${date}`,
      currentVersion: 'Current version',
    },
    footer: { docs: 'Legal' },
  },
} as const;
