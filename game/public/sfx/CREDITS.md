# Crédits des sons

Les fichiers `el_*` (bruitages de table, foule, interface et ambiances lakou, plage, marché) ont été générés
avec **ElevenLabs** (Sound Effects v3, décembre 2026), puis recadrés et mis au même volume.
Sound effects generated with ElevenLabs (elevenlabs.io).

Tous les bruitages de ce dossier sont sous licence **CC0 1.0** (domaine public), de Kenney (kenney.nl) :

| Fichiers | Pack |
|---|---|
| `impact_*` | Kenney « Impact Sounds » |
| `cardPlace*`, `cardSlide*`, `chips*`, `dieShuffle*` | Kenney « Casino Audio » |

Les sons sont recadrés par le jeu (début, volume) au chargement ; un limiteur sur la sortie (−2 dBFS, ratio 20)
évite la saturation quand plusieurs sons tombent ensemble. La musique est ramenée vers −16 LUFS pendant la lecture
(mesure RMS, `07f_audio.js`), avant le volume choisi par le joueur.

Les grillons et le vent de l'ambiance sont synthétisés en direct (aucun fichier).
Les voix et les musiques sont générées pour le jeu et hébergées à part ; leur liste est dans `05_voices.js`.

Mesures (ffmpeg ebur128) : plusieurs fichiers ont un pic au-dessus de 0 dBFS (jusqu'à +4,5 dB pour
`dieShuffle2.mp3`) ; le limiteur les rattrape. À refaire proprement si des sons remplacent ceux-ci : exporter à −1 dBTP.
