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
| Pòtoriko | double-six | 2 contre 2 | 7 | 500 points | Points de toutes les mains. Capicú : +100 (pas avec un double). Chiva : finir à zéro. |
| Kiba | double-neuf (55) | 2 contre 2 | 10 | 100 points | 15 dominos dorment, donc le 9-9 peut dormir : le plus gros double sorti ouvre la première manche. |
| Jamayik (Partner) | double-six | 2 contre 2 | 7 | 6 manches | Six love : gagner 6 à 0. |
| Jamayik (Cut Throat) | double-six | 3, chacun pour soi | 7 | 6 manches | |

Fèmé (jeu bloqué) : dans toutes les îles, la main (ou l'équipe) qui a le moins de points gagne la manche,
sauf si « fèmé nul » est choisi.

## Relecture (décembre 2026)

Relu à partir de règlements publiés (fédérations, clubs, tournois) et des usages les plus répandus :

- **Haïti** : 4 joueurs chacun pour soi, 7 dominos, le double-six ouvre la première manche, puis le gagnant
  ouvre avec ce qu'il veut. Les pens sont bien l'usage. Le but en manches varie d'une table à l'autre : 4 gardé.
- **Rép. dominicaine** : parejas à 200 points, le gagnant compte toutes les mains, fèmé (tranque) à l'équipe la plus
  légère. La capicúa vaut 25 ou 30 selon les clubs : 30 gardé. Le « pase corrido » (+25 ou +30) n'est pas joué.
- **Porto Rico** : on trouve des parties à 100, 200 et 500 ; « el 500 » est la plus typique, gardée.
  Corrigé : la capicú rapporte maintenant 100 points, comme au 500, et ne compte pas si le dernier domino est un double
  (c'était déjà le cas dans le moteur). Pas encore joué : le « chuchazo » (finir sur le double-blanc).
- **Cuba** : double-neuf, 10 dominos chacun, 15 qui dorment, 100 points en équipe. Corrigé : le 9-9 peut dormir,
  c'est donc le plus gros double sorti qui ouvre (c'est ce que faisait déjà le moteur ; les textes disaient « le 9-9 »).

Ce qui reste à confirmer par des joueurs : le but d'Haïti en manches, et si on joue la capicú à Porto Rico avec
d'autres montants que 100.

## Tour des îles et Pawòl domino

Le Tour des îles (`07l_tour.js`) raconte en 10 chapitres le voyage de Papa Lolo, de la Martinique à la Jamaïque
et retour, chaque chapitre avec les règles de son île. Pendant ces parties, les ordis parlent avec les expressions
de l'île (`PAWOL`), qu'on retrouve dans **Plis → Pawòl domino**.

Relu en décembre 2026 :

- Haïti : « Pen pou ou » voulait dire « du pain pour toi » ; corrigé en « Pens pou ou ».
- Guadeloupe : « Lajan an tab-la » n'est pas une expression de domino ; remplacé par « Fèmé ! ».
- Porto Rico : la définition de « Capicú » était fausse (« fermer des deux côtés ») ; corrigée.
- Cuba : « Doble nueve » ne dit plus que le 9-9 ouvre ; ajout de « Dale agua » (mélanger), dit aussi à Cuba.
- Martinique : « Mwen » (forme guadeloupéenne et haïtienne) remplacé par « Man » dans la bouche de Papa Lolo.
- Fêtes : Crop Over suit maintenant le Grand Kadooment (1er lundi d'août) au lieu de dates fixes ; le 1er janvier
  haïtien s'écrit « Premye janvye » ; la Fèt Gede est mieux décrite ; ajout des Fiestas de la Calle San Sebastián
  (Porto Rico, 3e week-end de janvier). Pas de fête cubaine pour l'instant : les dates nationales sont politiques.
- Orthographe créole (GEREC) : déterminant attaché par un trait d'union (« jodi-a », « jé-a »), plus de « yo »
  pluriel haïtien dans les textes martiniquais et guadeloupéens.
