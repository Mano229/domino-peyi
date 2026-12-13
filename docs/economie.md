# Économie de Domino Péyi

Les règles (coffres, saison, vitrine) sont dans `game/src/core/economy.ts` et testées dans `economy.test.ts`.
La simulation se relance avec :

```
node --experimental-strip-types scripts/sim-economie.mjs
```

## Ce qui rapporte

| Source | Gain |
|---|---|
| Manche gagnée | 10 pièces |
| Partie gagnée | 50 pièces (+25 par cochon), + un coffre une fois sur deux environ |
| Partie nulle | 15 pièces |
| Mission du jour (4 par jour) | 30 pièces |
| Cadeau des trophées (tous les 40) | 100 pièces, +25 par palier atteint, au plus 300 (avant : 150 à 650) |
| Palier de saison (30 par saison) | 20 à 65 pièces ; un coffre tous les 3 paliers ; Gwo kès tous les 5 ; Kès lò au 15e et au 30e |
| Succès (40) | 10 à 500 pièces, une seule fois chacun |

## Saisons

Une saison dure 6 semaines (la saison 1 a commencé le lundi 5 janvier 2026) et compte 30 paliers de 250 XP.
Partie gagnée : 30 XP, perdue : 15 XP, défi du jour : +25, partie en ligne : +10.
Les paliers sont donnés tout de suite, sans rien à réclamer, et sans version payante.

## Coffres honnêtes

Les chances sont affichées à chaque ouverture. On tire d'abord la rareté, puis un objet de cette rareté parmi
tout le catalogue : si le joueur l'a déjà, il reçoit 25 % de son prix en pièces (doublon). Au plus tard au 10e coffre
sans objet Ékstra ou Lèjand, le suivant en donne un qu'il n'a pas encore (tant qu'il en reste).

| Coffre | Pièces | Objet | Kouran | Ra | Ékstra | Lèjand |
|---|---|---|---|---|---|---|
| Ti kès | 20–45 | 15 % | 10,5 % | 3,8 % | 0,8 % | 0 % |
| Gwo kès | 50–100 | 30 % | 15 % | 10,5 % | 3,9 % | 0,6 % |
| Kès lò | 110–200 | 60 % | 18 % | 24 % | 14,4 % | 3,6 % |

## Vitrine de la semaine et liste d'envies

Chaque lundi, 6 objets sont mis en vitrine à −20 %, les mêmes pour tout le monde. Un objet peut être ajouté à la
liste d'envies depuis sa fiche : le jeu prévient en début de semaine s'il est en vitrine. L'offre du jour (−30 %)
reste en place ; c'est le prix le plus bas des deux qui compte.

## Simulation sur 30 jours (décembre 2026)

Hypothèses : le joueur achète au plus un objet par jour, d'abord dans la vitrine.

| Profil | Parties/jour | Pièces gagnées en 30 j | Objets | Valeur du catalogue | Palier de saison | Coffres |
|---|---|---|---|---|---|---|
| Occasionnel | 3 | 7527 | 26/36 | 61 % | 10/30 | 22 |
| Régulier | 8 | 26618 | 36/36 | 100 % | 25/30 | 77 |
| Passionné | 20 | 83538 | 36/36 | 100 % | 30/30 | 190 |

Évolution (jour : pièces en poche · objets · palier)

- Occasionnel : J1 200 · 1 · 0 ; J7 371 · 5 · 2 ; J14 775 · 14 · 4 ; J30 667 · 26 · 10

## Lecture

- Le joueur occasionnel (3 parties par jour) a environ 60 % du catalogue au bout d'un mois et le palier 10 de
  la saison : il a de quoi viser, sans être bloqué.
- Le joueur régulier (8 parties) finit le catalogue actuel en un mois. Ce n'est pas l'argent qui manque,
  c'est le contenu : 36 objets. Les lieux par île, les nouveaux persos et la boutique tournante ajouteront de quoi
  dépenser. Si le catalogue ne grossit pas, le levier le plus doux est la prime de victoire (50 → 35 pièces).
- Le passionné accumule des pièces sans usage après deux semaines : prévoir des objets Lèjand rares (1 500 à
  3 000 pièces) et des cosmétiques de saison qui ne reviennent pas.
- Changements faits suite à la simulation : paliers de saison à 250 XP (au lieu de 100 : la saison se finissait en
  deux semaines pour un régulier) et cadeau des trophées plafonné à 300 pièces.
