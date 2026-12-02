import type { Lang } from './i18n';
import type { Game } from './data';

export const copy = {
  released: { ru: 'Выпущенные игры', en: 'Released games' },
  development: { ru: 'В разработке', en: 'In Development' },
  upcoming: { ru: 'Скоро', en: 'Coming Soon' },
  available: { ru: 'Доступно', en: 'Available' },
  ended: { ru: 'Завершено', en: 'Ended' },
  latest: { ru: 'Последние новости', en: 'Latest news' },
  events: { ru: 'Сезонные события', en: 'Seasonal events' },
  updates: { ru: 'История обновлений', en: 'Update history' },
  related: { ru: 'Связанные новости', en: 'Related news' },
  features: { ru: 'Особенности', en: 'Features' },
  modes: { ru: 'Режимы', en: 'Modes' },
  press: { ru: 'Пресс-центр', en: 'Press' },
  all: { ru: 'Все категории', en: 'All categories' },
  empty: { ru: 'В этой категории пока нет публикаций.', en: 'There are no posts in this category yet.' },
  draft: { ru: 'Черновик', en: 'Draft' },
};
export const gameName = (game: Game, lang: Lang) => game.localizedTitle?.[lang] ?? game.title;
