# Règles des îles

Le choix « Règles de l'île » se fait dans la feuille **Changer de partie**. Les règles sont dans `game/src/core/islands.ts`,
le moteur les applique dans `game/src/core/engine.ts`, et `islands.test.ts` joue 1 000 parties complètes par île
en vérifiant à chaque coup que tous les dominos sont là une seule fois et que le serpent est continu.

Ces règles sont jouées contre l'ordi. En ligne, la table reste aux règles martiniquaises pour l'instant.

| Île | Jeu | Joueurs | Main | But | Particularités |
|---|---|---|---|---|---|
| Matinik | double-six | 3 | 7 | 3 manches | Quand chacun a gagné une manche, la partie s'arrête. Cochon : finir à zéro. |
| Gwadloup | double-six | 3 | 7 | 3 manches | Comme en Martinique. |
| Ayiti | double-six | 4, chacun pour soi | 7 | 4 manches | Qui ne gagne rien porte les pens (pinces à linge). |
| Dominikana | double-six | 2 contre 2 (parejas) | 7 | 200 points | Le gagnant marque les points de toutes les mains. Capicúa : +30. Zapato : finir à zéro. |
| Pòtoriko | double-six | 2 contre 2 | 7 | 500 points | Points de toutes les mains. Chiva : finir à zéro. |
| Kiba | double-neuf (55) | 2 contre 2 | 10 | 100 points | 15 dominos dorment. Le 9-9 ouvre la première manche. |
| Jamayik (Partner) | double-six | 2 contre 2 | 7 | 6 manches | Six love : gagner 6 à 0. |
| Jamayik (Cut Throat) | double-six | 3, chacun pour soi | 7 | 6 manches | |

Fèmé (jeu bloqué) : dans toutes les îles, la main (ou l'équipe) qui a le moins de points gagne la manche,
sauf si « fèmé nul » est choisi.

Points à faire relire par des joueurs de chaque île : le but d'Haïti (4 manches), celui de Porto Rico (500 ou 200 selon
les tables) et le bonus de capicúa, qui varie selon les clubs.

## Tour des îles et Pawòl domino

Le Tour des îles (`07l_tour.js`) raconte en 10 chapitres le voyage de Papa Lolo, de la Martinique à la Jamaïque
et retour, chaque chapitre avec les règles de son île. Pendant ces parties, les ordis parlent avec les expressions
de l'île (`PAWOL`), qu'on retrouve dans **Plis → Pawòl domino**.

À faire relire par des joueurs de chaque île : les expressions haïtiennes, cubaines et portoricaines
(« chiva », « pollona », « botar la gorda »…) et les dates des fêtes (`fetesOf`).
