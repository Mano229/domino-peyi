/** Jeu d'icônes unique du jeu : Phosphor (licence MIT), style « fill ». */
import bell from '@phosphor-icons/core/assets/fill/bell-fill.svg?raw';
import bug from '@phosphor-icons/core/assets/fill/bug-fill.svg?raw';
import chat from '@phosphor-icons/core/assets/fill/chat-circle-dots-fill.svg?raw';
import check from '@phosphor-icons/core/assets/fill/check-fill.svg?raw';
import crown from '@phosphor-icons/core/assets/fill/crown-fill.svg?raw';
import floppy from '@phosphor-icons/core/assets/fill/floppy-disk-fill.svg?raw';
import gear from '@phosphor-icons/core/assets/fill/gear-six-fill.svg?raw';
import lightning from '@phosphor-icons/core/assets/fill/lightning-fill.svg?raw';
import mic from '@phosphor-icons/core/assets/fill/microphone-fill.svg?raw';
import play from '@phosphor-icons/core/assets/fill/play-fill.svg?raw';
import question from '@phosphor-icons/core/assets/fill/question-fill.svg?raw';
import share from '@phosphor-icons/core/assets/fill/share-network-fill.svg?raw';
import signout from '@phosphor-icons/core/assets/fill/sign-out-fill.svg?raw';
import sparkle from '@phosphor-icons/core/assets/fill/sparkle-fill.svg?raw';
import store from '@phosphor-icons/core/assets/fill/storefront-fill.svg?raw';
import trophy from '@phosphor-icons/core/assets/fill/trophy-fill.svg?raw';
import users from '@phosphor-icons/core/assets/fill/users-three-fill.svg?raw';
import whatsapp from '@phosphor-icons/core/assets/fill/whatsapp-logo-fill.svg?raw';
import house from '@phosphor-icons/core/assets/fill/house-fill.svg?raw';
import user from '@phosphor-icons/core/assets/fill/user-circle-fill.svg?raw';
import dots from '@phosphor-icons/core/assets/fill/dots-three-fill.svg?raw';
import calendar from '@phosphor-icons/core/assets/fill/calendar-fill.svg?raw';
import speaker from '@phosphor-icons/core/assets/fill/speaker-high-fill.svg?raw';
import mute from '@phosphor-icons/core/assets/fill/speaker-slash-fill.svg?raw';
import map from '@phosphor-icons/core/assets/fill/map-trifold-fill.svg?raw';
import medal from '@phosphor-icons/core/assets/fill/medal-fill.svg?raw';
import gift from '@phosphor-icons/core/assets/fill/gift-fill.svg?raw';
import book from '@phosphor-icons/core/assets/fill/book-open-fill.svg?raw';
import heart from '@phosphor-icons/core/assets/fill/heart-fill.svg?raw';
import bulb from '@phosphor-icons/core/assets/fill/lightbulb-fill.svg?raw';
import playc from '@phosphor-icons/core/assets/fill/play-circle-fill.svg?raw';
import pause from '@phosphor-icons/core/assets/fill/pause-fill.svg?raw';
import skip from '@phosphor-icons/core/assets/fill/skip-forward-fill.svg?raw';
import userplus from '@phosphor-icons/core/assets/fill/user-plus-fill.svg?raw';
import globe from '@phosphor-icons/core/assets/fill/globe-hemisphere-west-fill.svg?raw';
import sun from '@phosphor-icons/core/assets/fill/sun-fill.svg?raw';
import lock from '@phosphor-icons/core/assets/fill/lock-fill.svg?raw';

const SVG: Record<string, string> = {
  bell,
  bug,
  chat,
  check,
  crown,
  floppy,
  gear,
  lightning,
  mic,
  play,
  question,
  share,
  signout,
  sparkle,
  store,
  trophy,
  users,
  whatsapp,
  house,
  user,
  dots,
  calendar,
  speaker,
  mute,
  map,
  medal,
  gift,
  book,
  heart,
  bulb,
  playc,
  pause,
  skip,
  userplus,
  globe,
  sun,
  lock,
};

/** Icône en ligne, à la couleur du texte autour. */
export const icon = (name: string, cls = ''): string => {
  const s = SVG[name];
  if (!s) return '';
  return s.replace('<svg ', `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false" `);
};
