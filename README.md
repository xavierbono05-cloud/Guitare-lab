# Guitare Lab

Application web pour progresser à la guitare : progressions d'accords expliquées, doigtés adaptés à votre guitare et à votre niveau, tablatures rythmiques par style, accompagnement basse + batterie, exercices construits sur la grille en cours, entraînement de l'oreille, accordeur et métronome.

Fonctionne sans installation, hors connexion après la première visite, et peut être ajoutée à l'écran d'accueil du téléphone.

## Méthodes de génération
- Grilles célèbres (axe pop, blues 12 mesures, ii–V–I, cadence andalouse…)
- Phrases du style (blues, flamenco, celtique, afro : ouverture, milieu, fin typiques)
- Fonctions tonales (Tonique → Sous-dominante → Dominante)
- Chaînes de Markov (probabilités d'enchaînement par répertoire)
- Réharmonisation jazz (substitution tritonique, ii–V, dominantes secondaires, diminué de passage, backdoor)
- Emprunts modaux (mineur parallèle)
- Transformations néo-riemanniennes (P, L, R)
- Vamps modaux (dorien, mixolydien, lydien, phrygien, éolien)

## À la manière de
Choisir un artiste règle la guitare, le tempo, l'accompagnement, les grilles, les rythmiques, la gamme d'impro, une fiche et un exercice. Tout le contenu est original. Pour ajouter un artiste : un bloc de plus dans `js/artists.js` (mode d'emploi en tête du fichier).

## Structure
- `index.html`, `css/style.css`
- `js/theory.js` notes, accords, gammes · `js/voicings.js` calcul des doigtés · `js/harmony.js` générateurs
- `js/phrases.js` phrases typiques par style (à compléter librement) · `js/groove.js` batterie et basse par style · `js/backup.js` sauvegarde dans un fichier
- `js/rhythm.js` motifs et tablatures · `js/audio.js` son (instruments enregistrés + batterie synthétisée), notes dans `samples/` · `js/exercises.js` · `js/tuner.js` · `js/svg.js`
- `sw.js` + `manifest.webmanifest` : application installable et hors ligne

Aucune dépendance, aucun outil de build : les fichiers sont servis tels quels par GitHub Pages.

## Crédits
Tous les enregistrements sont dans le domaine public (CC0). Merci à leurs auteurs :
- guitares folk et classique, basse : [Meta Open Sound](https://github.com/facebookincubator/Meta-open-sound)
- Stratocaster : [FreePats, FSBS Electric Guitar](https://freepats.zenvoid.org/ElectricGuitar/clean-electric-guitar.html)
- guitare à micros doubles et cordes étouffées : [Karoryfer, Emilyguitar](https://github.com/sfzinstruments/karoryfer.emilyguitar)

Les notes ont été raccourcies, réaccordées et regroupées dans un fichier par instrument (`samples/`, avec `index.json`).
