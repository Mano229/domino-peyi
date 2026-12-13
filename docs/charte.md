# Charte graphique de Domino Péyi

Le jeu doit avoir l'air d'une seule main : un lakou antillais chaleureux, du bois, du madras, de la lumière du soir.
Rien ne doit rappeler un autre jeu (pas de reprise de personnages, d'écrans ou d'éléments d'un jeu existant).

## Couleurs

Toutes les couleurs sont dans `game/src/styles/tokens.css`. On écrit `var(--jon)`, jamais `#f5b71c`.
Le test `src/core/colors.test.ts` bloque toute nouvelle couleur écrite en dur ailleurs (plafond qui ne peut que baisser :
374 dans `index.html`, 438 dans le code legacy, 20 dans l'interface et la 3D au 13 décembre 2026).

| Nom | Valeur | Usage |
|---|---|---|
| `--bwa` | #6b3a1e | bois sombre : cadres, barre du bas |
| `--bwa-clair` | #b0652b | faces des panneaux de bois |
| `--krem` | #fff3dc | papier : fond des panneaux |
| `--lank` | #3a1f0e | texte sur fond clair (brun, jamais noir) |
| `--wouj` | #c62e26 | rouge madras : danger, cochon, marque |
| `--jon` | #f5b71c | jaune madras : sélection, pièces, onglet actif |
| `--vet` | #2e9e45 | vert canne : action principale (Jouer) |
| `--lanme` | #148fa6 | bleu lagon : actions secondaires |

Chaque couleur de bouton a son « bord » (`--vet-bord`…) pour le relief. Texte : contraste 4,5:1 minimum,
vérifié par axe-core dans le test navigateur.

## Palettes des îles

Quand une partie se joue avec les règles d'une île, l'étiquette de manche prend ses couleurs (`data-isl`).
Elles reprennent les drapeaux ; elles servent aux lieux, aux cartes du Tour des îles et aux futurs décors.

| Île | `--isl-a` | `--isl-b` | Texte |
|---|---|---|---|
| Martinique | #c62e26 rouge | #2e9e45 vert | blanc |
| Guadeloupe | #1d3f9a bleu | #f5b71c jaune | blanc |
| Haïti | #0a3a8c bleu | #c8102e rouge | blanc |
| Rép. dominicaine | #002d62 bleu | #ce1126 rouge | blanc |
| Porto Rico | #0050f0 bleu | #ed0000 rouge | blanc |
| Cuba | #002a8f bleu | #cf142b rouge | blanc |
| Jamaïque | #007a3d vert | #fed100 or | noir |

## Typographie

- Titres, boutons, chiffres : **Lilita One**.
- Texte : **Nunito** (600 pour le texte, 800 et 900 pour les libellés).
- Trois arrondis : `--r-s` 12 px, `--r-m` 18 px, `--r-l` 26 px.

## Illustrations (lieux, persos, icône)

- Un seul style : 3D façon film d'animation, chaleureux, lumière dorée, matières visibles (bois, tissu, céramique).
- Personnages : peau, cheveux et vêtements antillais variés ; expressions lisibles à 64 px ; trois expressions par perso
  (neutre, content, vexé).
- Lieux : un par île (cour de case en Martinique, colmado à Saint-Domingue, parc de La Havane, yard à Kingston…),
  la table de jeu au premier plan, sans texte ni logo réel.
- Format : WebP, 1600 px de large pour les lieux, 512 px pour les portraits, fond transparent pour les persos.
- Licences : chaque image ajoutée a sa ligne dans un fichier CREDITS.md à côté d'elle.

## Mouvements

Transitions de 180 à 260 ms. Tout ce qui bouge s'arrête quand le système demande de réduire les animations.
