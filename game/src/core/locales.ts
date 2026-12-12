export type LocaleId = 'fr' | 'mq' | 'gp' | 'gf';

export interface LocaleInfo {
  id: LocaleId;
  label: string;
  htmlLang: string;
  draft: boolean;
}

export const LOCALES: readonly LocaleInfo[] = [
  { id: 'fr', label: 'Français', htmlLang: 'fr', draft: false },
  { id: 'mq', label: 'Kréyol Matinik', htmlLang: 'fr-x-martinique', draft: true },
  { id: 'gp', label: 'Kréyòl Gwadloupéyen', htmlLang: 'fr-x-guadeloupe', draft: true },
  { id: 'gf', label: 'Kréyòl Gwiyanè', htmlLang: 'fr-x-guyane', draft: true },
];

type Key =
  | 'settings'
  | 'language'
  | 'play'
  | 'rules'
  | 'welcome'
  | 'yes'
  | 'no'
  | 'draftNotice';

const CATALOG: Record<LocaleId, Record<Key, string>> = {
  fr: {
    settings: 'Paramètres',
    language: 'Langue',
    play: 'Jouer',
    rules: 'Règles',
    welcome: 'Bienvenue',
    yes: 'Oui',
    no: 'Non',
    draftNotice: 'Traduction en cours : les textes principaux restent en français.',
  },
  mq: {
    settings: 'Paramèt',
    language: 'Lang',
    play: 'Jwé',
    rules: 'Règ',
    welcome: 'Byenvini',
    yes: 'Wi',
    no: 'Non',
    draftNotice: 'Tradiksyon an ka fet : yo poko tcheke tout tèks yo.',
  },
  gp: {
    settings: 'Paramèt',
    language: 'Lang',
    play: 'Jwé',
    rules: 'Règ',
    welcome: 'Byenvini',
    yes: 'Wi',
    no: 'Non',
    draftNotice: 'Tradiksyon an ka fet : tout tèks yo poko verifye.',
  },
  gf: {
    settings: 'Réglaj',
    language: 'Lang',
    play: 'Jwé',
    rules: 'Règ',
    welcome: 'Bonjou',
    yes: 'Wi',
    no: 'Non',
    draftNotice: 'Tradiksyon ka fèt : tout téks toujou pa verifyé.',
  },
};

export const normalizeLocale = (value: unknown): LocaleId =>
  LOCALES.some((locale) => locale.id === value) ? (value as LocaleId) : 'fr';

export const localeInfo = (value: unknown): LocaleInfo =>
  LOCALES.find((locale) => locale.id === normalizeLocale(value)) as LocaleInfo;

export const tr = (locale: unknown, key: Key): string =>
  CATALOG[normalizeLocale(locale)][key];

export const applyLocale = (locale: unknown): LocaleInfo => {
  const info = localeInfo(locale);
  document.documentElement.lang = info.htmlLang;
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n as Key;
    if (key in CATALOG[info.id]) element.textContent = tr(info.id, key);
  });
  document.querySelectorAll<HTMLElement>('[data-i18n-draft]').forEach((element) => {
    element.hidden = !info.draft;
  });
  return info;
};
