export type LocaleId = 'fr' | 'mq' | 'gp' | 'gf' | 'en';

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
  { id: 'en', label: 'English', htmlLang: 'en', draft: false },
];

/** Les mots de jeu (boudé, kochon, fèmé…) restent en créole dans toutes les langues. */
export type Key =
  | 'settings'
  | 'language'
  | 'play'
  | 'rules'
  | 'welcome'
  | 'yes'
  | 'no'
  | 'draftNotice'
  | 'playOnline'
  | 'withFamily'
  | 'challenge'
  | 'shop'
  | 'ranking'
  | 'missions'
  | 'mode'
  | 'ai'
  | 'players'
  | 'musicGame'
  | 'musicVol'
  | 'sfxVol'
  | 'voiceVol'
  | 'musicMenu'
  | 'voices'
  | 'aiSpeed'
  | 'table3d'
  | 'players3d'
  | 'vibration'
  | 'bigMode'
  | 'colorBlind'
  | 'inRanking'
  | 'backup'
  | 'profile'
  | 'nickname'
  | 'ambVol'
  | 'discreet';

export const CATALOG: Record<LocaleId, Record<Key, string>> = {
  fr: {
    settings: 'Paramètres',
    language: 'Langue',
    play: 'Jouer',
    rules: 'Règles',
    welcome: 'Bienvenue',
    yes: 'Oui',
    no: 'Non',
    draftNotice: 'Traduction en cours : les textes principaux restent en français.',
    playOnline: 'Jouer en ligne',
    withFamily: 'entre amis & famille',
    challenge: 'Défie Papa Lolo',
    shop: 'Boutik',
    ranking: 'Klasman',
    missions: 'MISYON JODI A',
    mode: 'Mode',
    ai: 'Ordi',
    players: 'Joueurs',
    musicGame: 'Mizik en jeu',
    musicVol: 'Volume musique',
    sfxVol: 'Volume bruitages',
    voiceVol: 'Volume des voix',
    musicMenu: 'Musique du menu',
    voices: 'Voix du jeu',
    aiSpeed: "Vitesse de l'ordi",
    table3d: 'Table en 3D',
    players3d: 'Joueurs en 3D autour de la table',
    vibration: 'Vibrations',
    bigMode: 'Gran moun : tout plus grand et plus lisible',
    colorBlind: 'Mode daltonien',
    inRanking: 'Apparaître au classement',
    backup: 'Sauvegarde',
    profile: 'Profil',
    nickname: 'Pseudo',
    ambVol: 'Ambiance (grillons, vent, lieu)',
    discreet: 'Mode discret : son bas, sans voix ni vibrations',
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
    playOnline: 'Jwé an liy',
    withFamily: 'épi zanmi é fanmi',
    challenge: 'Défié Papa Lolo',
    shop: 'Boutik',
    ranking: 'Klasman',
    missions: 'MISYON JODI A',
    mode: 'Mòd',
    ai: 'Òdi',
    players: 'Jwè',
    musicGame: 'Mizik an jé',
    musicVol: 'Volim mizik',
    sfxVol: 'Volim bri',
    voiceVol: 'Volim vwa',
    musicMenu: 'Mizik méni',
    voices: 'Vwa jé a',
    aiSpeed: 'Vitès òdi a',
    table3d: 'Tab an 3D',
    players3d: 'Jwè an 3D otou tab-la',
    vibration: 'Vibrasyon',
    bigMode: 'Gran moun : tout pi gran, pi klè',
    colorBlind: 'Mòd daltonien',
    inRanking: 'Parèt an klasman',
    backup: 'Sovgad',
    profile: 'Pwofil',
    nickname: 'Non jwè',
    ambVol: 'Lanbians (krikèt, van, koté-a)',
    discreet: 'Mòd dousman : son ba, san vwa ni vibrasyon',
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
    playOnline: 'Jwé an liy',
    withFamily: 'épi zanmi é fanmi',
    challenge: 'Défié Papa Lolo',
    shop: 'Boutik',
    ranking: 'Klasman',
    missions: 'MISYON JODI A',
    mode: 'Mòd',
    ai: 'Òdi',
    players: 'Jwè',
    musicGame: 'Mizik an jé',
    musicVol: 'Volim mizik',
    sfxVol: 'Volim bri',
    voiceVol: 'Volim vwa',
    musicMenu: 'Mizik méni',
    voices: 'Vwa jé a',
    aiSpeed: 'Vitès òdi a',
    table3d: 'Tab an 3D',
    players3d: 'Jwè an 3D otou tab-la',
    vibration: 'Vibrasyon',
    bigMode: 'Gran moun : tout pi gran, pi klè',
    colorBlind: 'Mòd daltonien',
    inRanking: 'Parèt an klasman',
    backup: 'Sovgad',
    profile: 'Pwofil',
    nickname: 'Non jwè',
    ambVol: 'Lanbians (krikèt, van, koté-a)',
    discreet: 'Mòd dousman : son ba, san vwa ni vibrasyon',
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
    playOnline: 'Jwé an liy',
    withFamily: 'ké zanmi ké fanmi',
    challenge: 'Défié Papa Lolo',
    shop: 'Boutik',
    ranking: 'Klasman',
    missions: 'MISYON JODI A',
    mode: 'Mòd',
    ai: 'Òdi',
    players: 'Jwè',
    musicGame: 'Mizik an jé',
    musicVol: 'Volim mizik',
    sfxVol: 'Volim bri',
    voiceVol: 'Volim vwa',
    musicMenu: 'Mizik méni',
    voices: 'Vwa jé a',
    aiSpeed: 'Vitès òdi a',
    table3d: 'Tab an 3D',
    players3d: 'Jwè an 3D otou tab-la',
    vibration: 'Vibrasyon',
    bigMode: 'Gran moun : tout pli gran, pli klè',
    colorBlind: 'Mòd daltonien',
    inRanking: 'Parèt an klasman',
    backup: 'Sovgad',
    profile: 'Pwofil',
    nickname: 'Non jwè',
    ambVol: 'Lanbians (krikèt, van, koté-a)',
    discreet: 'Mòd dousman : son ba, san vwa ni vibrasyon',
  },
  en: {
    settings: 'Settings',
    language: 'Language',
    play: 'Play',
    rules: 'Rules',
    welcome: 'Welcome',
    yes: 'Yes',
    no: 'No',
    draftNotice: 'Game words (boudé, kochon, fèmé…) stay in Creole.',
    playOnline: 'Play online',
    withFamily: 'with friends & family',
    challenge: 'Challenge Papa Lolo',
    shop: 'Shop',
    ranking: 'Ranking',
    missions: "TODAY'S MISSIONS",
    mode: 'Mode',
    ai: 'Computer',
    players: 'Players',
    musicGame: 'In-game music',
    musicVol: 'Music volume',
    sfxVol: 'Sound effects volume',
    voiceVol: 'Voice volume',
    musicMenu: 'Menu music',
    voices: 'Game voices',
    aiSpeed: 'Computer speed',
    table3d: '3D table',
    players3d: '3D players around the table',
    vibration: 'Vibration',
    bigMode: 'Gran moun: bigger and easier to read',
    colorBlind: 'Colour-blind mode',
    inRanking: 'Show me in the ranking',
    backup: 'Backup',
    profile: 'Profile',
    nickname: 'Nickname',
    ambVol: 'Ambience (crickets, wind, place)',
    discreet: 'Quiet mode: low sound, no voices or vibration',
  },
};

export const normalizeLocale = (value: unknown): LocaleId =>
  LOCALES.some((locale) => locale.id === value) ? (value as LocaleId) : 'fr';

export const localeInfo = (value: unknown): LocaleInfo =>
  LOCALES.find((locale) => locale.id === normalizeLocale(value)) as LocaleInfo;

export const tr = (locale: unknown, key: Key): string => CATALOG[normalizeLocale(locale)][key];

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
