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
};

/** Icône en ligne, à la couleur du texte autour. */
export const icon = (name: string, cls = ''): string => {
  const s = SVG[name];
  if (!s) return '';
  return s.replace('<svg ', `<svg class="ic${cls ? ' ' + cls : ''}" aria-hidden="true" focusable="false" `);
};
