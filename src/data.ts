import type { Lang, Localized } from './i18n';
import studioJson from '../content/studio.json';

export type StoreId = 'rustore' | 'google-play';

export interface Store {
  id: StoreId;
  url: string | null;
  status: 'available' | 'coming-soon';
}

export interface Trailer {
  ru: string | null;
  en: string | null;
}

export interface Dlc {
  title: Localized;
  description: Localized;
  trailer?: Trailer;
  features?: Record<Lang, string[]>;
  release?: Localized;
}

export interface Screenshot {
  /** File name without extension in /public/screens/<slug>/<lang>/. */
  file: string;
  caption: Localized;
}

export interface NewsItem {
  slug: string;
  date?: string;
  draft?: boolean;
  category: keyof typeof categories;
  description: Localized;
  event?: string;
  project?: string;
  game?: string;
  /** Path in /public; "{lang}" is replaced with the page language. */
  image?: string;
  title: Localized;
  text: Record<Lang, string[]>;
}

export interface Game {
  slug: string;
  title: string;
  localizedTitle?: Localized;
  status?: 'released' | 'in-development';
  platforms?: string[];
  updates?: string[];
  features?: Record<Lang, string[]>;
  modes?: Record<Lang, string[]>;
  press?: boolean;
  pressKit?: string;
  order: number;
  genre: Localized;
  tagline: Localized;
  description: Localized;
  trailer: Trailer;
  screenshots?: Screenshot[];
  /** Key art without text: 16:9 card image and optional hero background (paths in /public). */
  cover?: { card: string; hero?: string; og?: string };
  stores: Store[];
  dlc: Dlc[];
}

export const studio = studioJson;

type GameFile = Omit<Game, 'trailer' | 'stores' | 'dlc'> & Partial<Pick<Game, 'trailer' | 'stores' | 'dlc'>>;

const modules = import.meta.glob<GameFile>('/content/games/*.json', { eager: true, import: 'default' });
export const games: Game[] = Object.values(modules)
  .map((game) => ({ trailer: { ru: null, en: null }, stores: [], dlc: [], ...game }))
  .sort((a, b) => a.order - b.order);

const newsModules = import.meta.glob<NewsItem>('/content/news/*.json', { eager: true, import: 'default' });
/** Newest first. */
export const news: NewsItem[] = Object.values(newsModules)
  .filter((item) => import.meta.env.PREVIEW_DRAFTS === 'true' || (!item.draft && item.date))
  .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));

/** Trailer in the page language, falling back to Russian. */
export function pickTrailer(trailer: Trailer | undefined, lang: Lang): { id: string; native: boolean } | null {
  const localized = trailer?.[lang];
  if (localized) return { id: localized, native: true };
  if (trailer?.ru) return { id: trailer.ru, native: false };
  return null;
}

export interface GameEvent {
  slug: string;
  game: string;
  title: Localized;
  description: Localized;
  status: 'upcoming' | 'available' | 'ended';
  featured?: boolean;
  cover?: string;
  trailer?: Trailer;
  screenshots?: { src: string; caption: Localized }[];
}

export interface SecretProject {
  slug: string;
  status: 'in-development';
  title: Localized;
  tagline: Localized;
  description: Localized;
  signal: Localized;
}

export const events = Object.values(import.meta.glob<GameEvent>('/content/events/*.json', { eager: true, import: 'default' }));
export const projects = Object.values(import.meta.glob<SecretProject>('/content/projects/*.json', { eager: true, import: 'default' }));
export const categories = {
  announcements: { ru: 'Анонсы', en: 'Announcements' },
  updates: { ru: 'Обновления', en: 'Updates' },
  diaries: { ru: 'Дневники разработки', en: 'Dev Diaries' },
  behind: { ru: 'Закулисье', en: 'Behind the Scenes' },
  developer: { ru: 'Новости разработчика', en: 'Developer News' },
};
