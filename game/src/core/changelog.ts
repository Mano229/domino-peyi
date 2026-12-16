/** Historique des versions affiché dans « Quoi de neuf ». Le plus récent en premier. */
export interface Release {
  v: string;
  date: string;
  items: string[];
}

export const CHANGELOG: Release[] = [
  {
    v: '5.14.0',
    date: '2026-12-16',
    items: [
      'Personnages refaits en 3D haute résolution : plis, traits du visage, tresses et dreadlocks en relief',
      'Vraies textures sur les côtés de la tête (oreilles, tempes, cheveux) grâce à des vues de trois quarts',
      'Textures plus fines (2048) et plus nettes',
    ],
  },
  {
    v: '5.13.0',
    date: '2026-12-16',
    items: [
      'Les adversaires s\'installent dans les coins de la table : bien écartés, à 3 comme à 4',
      'Finition des personnages 3D : ombres de contact, contours chauds, flancs adoucis',
      'Gabarits harmonisés : plus de géant ni de tout petit autour de la table',
    ],
  },
  {
    v: '5.12.2',
    date: '2026-12-16',
    items: [
      'Manginette, Papa Lolo et Tonton Gaby passent en 3D sculptée : toute la bande est maintenant en vraie 3D',
    ],
  },
  {
    v: '5.12.1',
    date: '2026-12-16',
    items: [
      'Ti-Paul, Siméon et Sonson passent à leur tour en vraie 3D sculptée',
    ],
  },
  {
    v: '5.12.0',
    date: '2026-12-16',
    items: [
      'Ti-Jo, Fanfan, Rosette et Tatie passent en vraie 3D sculptée, comme Dédé et Lucette',
    ],
  },
  {
    v: '5.11.1',
    date: '2026-12-16',
    items: [
      "Les bras ont du poids : ils prennent de l'élan, dépassent un peu et reviennent, au lieu de glisser d'une pose à l'autre",
      'Quand un joueur pose, son bras et son buste vont vers l’endroit exact où tombe le domino',
    ],
  },
  {
    v: '5.11.0',
    date: '2026-12-16',
    items: [
      "Retour de la vue de table d'avant, centrée sur la partie. La vue assise reste en essai dans les réglages",
      'La caméra glisse doucement vers le joueur qui réfléchit, sans jamais perdre le jeu de vue',
      'Chaque réplique a maintenant un son : quand une voix enregistrée manque, chaque personnage marmonne avec son timbre',
    ],
  },
  {
    v: '5.10.1',
    date: '2026-12-16',
    items: [
      'Vue assise : le tapis choisi en boutique s\'affiche enfin sur la table 3D (madras, drapeaux, plage…)',
      'Les dominos posés sont plus grands et au centre de la table',
      'Les joueurs restent toujours entiers à l\'écran',
      "Le trophée caché sous la boisson a disparu",
    ],
  },
  {
    v: '5.10.0',
    date: '2026-12-16',
    items: [
      "Vue assise : les joueurs sont maintenant vraiment à la table, dans la même scène 3D. Mêmes lumières, ombres sur la table, avant-bras posés sur le bord du bois",
      'Leurs dominos sont debout sur le tapis, devant eux',
    ],
  },
  {
    v: '5.9.0',
    date: '2026-12-16',
    items: [
      "Vue assise : en paysage, tu es à la table. Elle est dessinée en vraie 3D depuis ta chaise (cadre en bois verni, tapis en feutre), et les joueurs sont assis en face de toi",
      'Une ampoule chaude éclaire la table, avec un rendu « cinéma » des couleurs partagé par la table et les personnages',
    ],
  },
  {
    v: '5.8.1',
    date: '2026-12-16',
    items: ["Gwoup : bouton ✕ et « Fermer » pour fermer la fenêtre sans quitter le groupe ; quitter demande une confirmation"],
  },
  {
    v: '5.8.0',
    date: '2026-12-15',
    items: [
      'Nouveau : ton gwoup ! Ta bande toujours connectée, même hors partie : qui est là, messages, vocal, et invitation à ta table en un geste',
      "En ligne, la revanche relance bien la partie pour tout le monde (avant, les autres restaient bloqués sur le résultat)",
      "Quand tu reviens dans l'appli après que l'ordi a joué pour toi, tu reprends la main tout de suite",
    ],
  },
  {
    v: '5.7.0',
    date: '2026-12-15',
    items: [
      'Nouveaux bruits de table enregistrés : pose, double claqué, mélange, toc pour passer, pièces, fin de manche',
      "Une vraie ambiance par lieu : grillons et grenouilles au lakou, vagues à la plage, foule au marché",
      'Le cochon se fait chambrer : tchip et rires autour de la table',
    ],
  },
  {
    v: '5.6.1',
    date: '2026-12-15',
    items: ["Nouveau logo en relief bois et or, et nouvelle icône d'application sur fond madras"],
  },
  {
    v: '5.6.0',
    date: '2026-12-15',
    items: [
      "Dédé et Lucette bougent comme de vraies personnes : ils se grattent la tête, se tiennent le menton quand ils réfléchissent, lèvent les bras quand ils gagnent et s'affaissent quand ils perdent",
    ],
  },
  {
    v: '5.5.0',
    date: '2026-12-15',
    items: [
      'Dédé et Lucette en vraie 3D : modèles générés à partir de leurs portraits, avec squelette, textures et animations (poser, toquer, réfléchir)',
    ],
  },
  {
    v: '5.4.0',
    date: '2026-12-15',
    items: [
      "On joue maintenant dans le lieu choisi : la lakou, la plage ou le marché apparaissent derrière la table, avec la lumière de fin d'après-midi",
      'Cadre de table en bois veiné, tapis avec ses fibres et la lumière de la lampe, liseré doré',
      'Dominos en résine vernie : reflets doux, couleur ivoire, points gravés',
      'Les claquements viennent du côté où le domino tombe, avec une légère résonance de véranda',
    ],
  },
  {
    v: '5.3.1',
    date: '2026-12-14',
    items: [
      'Personnages 3D allégés : 5 fois moins lourds à charger, même rendu, plus fluides sur téléphone',
    ],
  },
  {
    v: '5.3.0',
    date: '2026-12-14',
    items: [
      'Les 12 personnages sont maintenant sculptés en 3D : vrai visage (arcades, nez, pommettes, lèvres, sourire), vrai corps et vrais bras',
      'Chacun a ses vêtements sculptés : col, boutons, poche, revers de manches, volants, décolleté',
      'Barbes, moustaches et cheveux font partie du visage ; yeux avec paupières qui clignent',
      'Les épaules et les coudes plient comme de vrais bras quand ils posent, frappent ou fêtent',
    ],
  },
  {
    v: '5.2.0',
    date: '2026-12-14',
    items: [
      'Brassage avant chaque manche : les dominos face cachée tournent sur la table, celui qui commence mélange, puis chacun tire ses dominos',
      'Les dominos de chaque adversaire sont debout devant lui sur la table, comme dans une vraie partie',
      'Le bouton d’aide « Ki sa ou ka fè ? » est retiré : à toi de trouver le bon coup',
    ],
  },
  {
    v: '5.1.0',
    date: '2026-12-14',
    items: [
      'Les adversaires sont maintenant assis en 3D derrière la table : Papa Lolo, Man Ginette, Tonton Gaby et toute la bande',
      'Ils lèvent le domino, puis le claquent sur le tapis (plus fort pour un double ou le dernier domino)',
      'Ils frappent la table quand ils passent, parlent quand ils lancent une phrase, réfléchissent à leur tour',
      'Fin de manche : le gagnant lève les bras, les autres boudent',
      'Réglage « Joueurs en 3D autour de la table » pour revenir à l’ancienne vue',
    ],
  },
  {
    v: '5.0.0',
    date: '2026-12-13',
    items: [
      'Nouvel accueil : un grand bouton Jouer, et la barre Lakou, Boutik, Klasman, Pwofil, Plis en bas',
      'Tour des îles : l’histoire de Papa Lolo en 10 chapitres, de la Martinique à la Jamaïque',
      'Règles des îles : Guadeloupe, Haïti, Dominikana (capicúa), Pòtoriko, Kiba en double-neuf, Jamayik',
      'Nouvel ordi « Mèt », et un conseil « Ki sa ou ka fè ? » 3 fois par partie',
      'Défi jodi a : la même donne pour tout le monde, chaque jour',
      'Saisons de 6 semaines, 40 succès, vitrine de la semaine et liste d’envies',
      'Coffres honnêtes : les chances sont affichées, un Ékstra garanti tous les 10 coffres',
      'Rewè : revois tes 3 dernières parties coup par coup',
      'Gran moun, mode daltonien, anglais, mode discret et réglage de l’ambiance',
      'Le jeu marche hors ligne, et le mode Clash s’appelle maintenant Rapid',
    ],
  },
  {
    v: '4.0.0',
    date: '2026-12-13',
    items: [
      'Nouvelle boutique : Lyé, Tapi, Domino, Bwason et Pèsonaj, avec raretés et fiche détaillée',
      'Lyé : choisis le décor de ton jeu (Lakou Grann, Ans lanmè, Gran mache… d’autres arrivent)',
      'Toutes les boissons redessinées, et 4 nouvelles : jus de maracudja, chodo, shrubb, sorbet coco',
      'Deux nouveaux persos à débloquer : Tatie Sully et Kapitèn Sonson',
      'Lòfè jodi a : un objet à −30 % chaque jour',
    ],
  },
  {
    v: '3.9.0',
    date: '2026-12-12',
    items: [
      'Nouvelle chanson avec paroles en créole : « An nou jwé domino »',
      'Elle joue dans les menus, et tu peux la choisir en partie (Mizik en jeu → Chanté)',
    ],
  },
  {
    v: '3.8.0',
    date: '2026-12-12',
    items: [
      'Musique douce « Lakou » dans les menus, ta musique en partie, avec un fondu entre les deux',
      'Volume des morceaux égalisé automatiquement, et toutes les voix au même niveau',
      'Nouveau réglage : volume des voix séparé des bruitages',
      'Sons pour les boutons, les bascules, le retour et les fenêtres, et un petit carillon quand c’est ton tour',
    ],
  },
  {
    v: '3.7.0',
    date: '2026-12-12',
    items: [
      'En ligne, tout le monde peut demander la revanche : quand tous la veulent, elle se lance toute seule',
      'Le téléphone vibre et le titre clignote quand c’est ton tour et que le jeu est en arrière-plan',
      'Salon : bouton WhatsApp direct, QR code à scanner, annonce quand quelqu’un rejoint',
      'Face-à-face : ton score contre chaque proche, dans le salon et dans ton profil',
    ],
  },
  {
    v: '3.6.0',
    date: '2026-12-12',
    items: [
      'Rangs : Bronz, Lajan, Lò, Platin, Dyaman, avec 3 divisions chacun (sauf Dyaman)',
      'Saisons d’un mois : récompense selon ton meilleur rang, puis tu gardes 40 % de tes points',
      'Kès à gagner à chaque victoire (meilleur kès si tu mets quelqu’un cochon) : pièces et parfois des dominos, une table ou un verre',
      'Historique de tes 20 dernières parties et carte de joueur à partager',
    ],
  },
  {
    v: '3.5.0',
    date: '2026-12-12',
    items: [
      'Leçon interactive : Papa Lolo t’apprend à jouer en une minute, sur une vraie manche',
      '+100 pièces à la fin de ta première leçon',
      'Dans tes premières parties, un conseil apparaît la première fois que tu dois choisir un bout ou que tu es boudé',
      'La leçon se relance depuis le bouton « Règ »',
    ],
  },
  {
    v: '3.4.0',
    date: '2026-12-12',
    items: [
      'La table passe en vraie 3D : dominos en relief, lumière, ombres et perspective',
      'Les dominos tombent du joueur sur la table en tournant, puis claquent',
      'Réglage « Table en 3D » pour revenir à la table plate sur les vieux téléphones',
    ],
  },
  {
    v: '3.3.0',
    date: '2026-12-12',
    items: [
      'Le domino prend son élan, claque, s’écrase : plus fort pour un double, encore plus pour « Domino ! »',
      'Ralenti et flash sur le dernier domino de la manche',
      'Les points se comptent domino par domino, avec une note qui monte',
      'Les ordis réfléchissent plus quand ils ont le choix, et hésitent sur un domino',
      'Les voisins sautent et le verre tremble quand on claque',
      'Ambiance du lakou : grillons, vent, feuilles qui passent, persos qui respirent',
      'La musique baisse quand un perso parle',
      'Ardoise à la craie, dominos ramassés entre les manches',
    ],
  },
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
