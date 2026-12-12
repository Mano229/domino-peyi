/** Historique des versions affiché dans « Quoi de neuf ». Le plus récent en premier. */
export interface Release {
  v: string;
  date: string;
  items: string[];
}

export const CHANGELOG: Release[] = [
  {
    v: '3.2.0',
    date: '2026-12-12',
    items: [
      'Glisse tes dominos avec le doigt jusqu’à la table',
      'La table tremble au « Domino ! » et au cochon',
      'Les pièces gagnées volent jusqu’à ton compteur',
      'Étoiles qui apparaissent une à une, écrans qui glissent',
    ],
  },
  {
    v: '3.1.0',
    date: '2026-12-12',
    items: [
      'Nouvelle charte « Lakou » : couleurs madras, bois et lagon partout',
      'Nouveau logo, écran de démarrage et icône d’appli',
      'Icônes redessinées dans les menus',
      'Boutons plus vivants quand tu appuies',
    ],
  },
  {
    v: '3.0.0',
    date: '2026-12-12',
    items: [
      'Une voix par personnage (voix créoles ElevenLabs)',
      'Réactions animées, confettis, vrais sons de dominos et de pièces',
      'Lien d’invitation direct et notifications pour prévenir tes proches',
      'Sauvegarde en ligne de ta progression (code DP-…)',
      'Carte de fin de partie à partager sur WhatsApp',
      'Nouveau moteur testé sur 10 000 parties à chaque mise à jour',
    ],
  },
];
