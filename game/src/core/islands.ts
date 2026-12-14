/**
 * Les règles de table de chaque île. Elles sont reprises de la façon dont on joue réellement,
 * simplifiées là où les usages varient d'un quartier à l'autre (voir docs/regles-des-iles.md).
 */
export interface IslandRules {
  id: string;
  name: string;
  /** plus gros numéro : 6 (double-six) ou 9 (double-neuf) */
  top: 6 | 9;
  /** dominos par main */
  hand: number;
  /** nombre de joueurs */
  n: 3 | 4;
  team: boolean;
  /** 'manches' : on compte les manches gagnées ; 'points' : on additionne les points des mains adverses */
  score: 'manches' | 'points';
  /** manches ou points à atteindre */
  target: number;
  /** quand chacun a gagné au moins une manche, la partie s'arrête (règle martiniquaise et guadeloupéenne) */
  allScore: boolean;
  /** bonus quand le dernier domino pouvait se poser des deux côtés (capicúa) */
  capicua: number;
  /** nom local de la honte : finir la partie sans rien marquer */
  shame: string;
  /** résumé affiché avant la partie */
  txt: string;
}

export const ISLANDS: IslandRules[] = [
  {
    id: 'mq',
    name: 'Matinik',
    top: 6,
    hand: 7,
    n: 3,
    team: false,
    score: 'manches',
    target: 3,
    allScore: true,
    capicua: 0,
    shame: 'Cochon',
    txt: '3 joueurs, 7 dominos chacun. Le premier à 3 manches gagne. Celui qui finit à zéro est cochon.',
  },
  {
    id: 'gp',
    name: 'Gwadloup',
    top: 6,
    hand: 7,
    n: 3,
    team: false,
    score: 'manches',
    target: 3,
    allScore: true,
    capicua: 0,
    shame: 'Cochon',
    txt: '3 joueurs, 7 dominos. Premier à 3 manches. Qui ne gagne aucune manche est cochon.',
  },
  {
    id: 'ht',
    name: 'Ayiti',
    top: 6,
    hand: 7,
    n: 4,
    team: false,
    score: 'manches',
    target: 4,
    allScore: false,
    capicua: 0,
    shame: 'Pens',
    txt: '4 joueurs, chacun pour soi, 7 dominos. Premier à 4 manches. Qui ne gagne rien porte les pens (pinces à linge).',
  },
  {
    id: 'do',
    name: 'Dominikana',
    top: 6,
    hand: 7,
    n: 4,
    team: true,
    score: 'points',
    target: 200,
    allScore: false,
    capicua: 30,
    shame: 'Zapato',
    txt: 'Parejas : 2 contre 2. Le gagnant de la manche marque les points de toutes les mains. Capicúa : +30. Première équipe à 200.',
  },
  {
    id: 'pr',
    name: 'Pòtoriko',
    top: 6,
    hand: 7,
    n: 4,
    team: true,
    score: 'points',
    target: 500,
    allScore: false,
    capicua: 100,
    shame: 'Chiva',
    txt: '2 contre 2, 7 dominos. On marque les points de toutes les mains. Capicú : +100. Première équipe à 500. Gagner sans que l’autre équipe marque, c’est la chiva.',
  },
  {
    id: 'cu',
    name: 'Kiba',
    top: 9,
    hand: 10,
    n: 4,
    team: true,
    score: 'points',
    target: 100,
    allScore: false,
    capicua: 0,
    shame: 'Pollona',
    txt: 'Double-neuf : 55 dominos, 10 chacun, 15 restent à dormir. 2 contre 2. Le plus gros double sorti ouvre. Première équipe à 100 points.',
  },
  {
    id: 'jm',
    name: 'Jamayik',
    top: 6,
    hand: 7,
    n: 4,
    team: true,
    score: 'manches',
    target: 6,
    allScore: false,
    capicua: 0,
    shame: 'Six love',
    txt: 'Partner : 2 contre 2, 7 dominos. Première équipe à 6 manches. Gagner 6 à 0, c’est le six love.',
  },
  {
    id: 'jc',
    name: 'Jamayik (Cut Throat)',
    top: 6,
    hand: 7,
    n: 3,
    team: false,
    score: 'manches',
    target: 6,
    allScore: false,
    capicua: 0,
    shame: 'Six love',
    txt: 'Cut Throat : 3 joueurs, chacun pour soi, 7 dominos. Premier à 6 manches.',
  },
];

export const islandOf = (id: string | undefined): IslandRules => ISLANDS.find((x) => x.id === id) || ISLANDS[0];
