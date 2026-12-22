# Family'zz — Site vitrine

Site one-page pour **Family'zz**, restaurant de burgers à Sucy-en-Brie
(21 place Sainte-Bernadette, 94370 — à côté de l'Auchan). 01 45 90 76 24.

> **À savoir :** le restaurant a son propre site officiel, **familyzz.fr**.
> Ce projet est une proposition de site alternative. Le contenu (carte, prix,
> horaires) et les photos en proviennent — voir « Sources » plus bas.

## Direction artistique — « Braise »

- Crème (`#f4f0e8`), encre (`#141210`), un seul accent braise (`#ef4116`).
- Deux voix typographiques, chacune à sa place : **Archivo** (variable) pour
  le titre en largeur expansée, l'interface et les libellés, et **Instrument
  Serif** pour les moments éditoriaux — titres de section, baseline du mur,
  appel final, avis en italique. Aucune police à chasse fixe nulle part.
  Apostrophes typographiques et chiffres tabulaires sur les prix.
- **Pas de petites capitales espacées en couleur.** Les onze étiquettes du
  site (« Les avis », « Accompagnements », « Best-sellers »…) sont en casse
  et chasse normales, à ~14 px : le cartouche minuscule, tracké et orange est
  la signature du gabarit généré. Les seules capitales qui restent sont du
  très grand titre, où elles sont un choix et non un réflexe.
- **Le titre est découpé dans la photo.** « BURGERS MAISON » en Archivo très
  expansée (`"wdth" 122, "wght" 800`), mais les lettres ne sont pas de
  l'encre : ce sont des fenêtres sur la nourriture (`background-clip: text`).
  Uniquement des gros plans de burgers — un mur végétal ou une terrasse n'y
  donnaient que des lettres gris-vert. Les photos de `img/titre/` sont
  **étalonnées à l'avance** : hautes lumières plafonnées (luminance ≤ 0,25,
  soit 3:1 au pire sur la crème), blancs et pains réchauffés. Plus besoin du
  voile sombre qui ternissait tout. Trois photos tournent toutes les 5,2 s, et
  **survoler un best-seller remplit le titre de ce burger-là**. Le cadrage de
  chaque photo (zoom, x, y) est dans `data-shots` / `data-pos`.
- **L'arrivée se résout dans les lettres.** Pas d'écran de chargement : on
  tombe d'emblée sur la photo plein cadre, comme une couverture, et c'est elle
  qui recule — en 1,1 s — jusqu'au rectangle exact du titre, où elle se
  dissout en ne laissant que les lettres remplies. Ni logo centré, ni barre de
  progression, ni fond noir. La version étalonnée de la même photo monte
  pendant le recul, pour que la dissolution ne saute pas. Techniquement : une fenêtre `clip-path` qui se
  referme sur le rectangle du `h1` et l'image qui glisse vers le cadrage de ce
  rectangle, les deux calculés à partir des géométries réelles mesurées au
  chargement — **décalage nul vérifié à 390, 768, 1024 et 1440 px**. Si la photo
  tarde, si l'écran bouge ou si l'on scrolle, l'ouverture s'efface au lieu de
  s'entêter. Sans JavaScript, le titre garde sa photo (chemin posé en CSS) et
  la page est entièrement lisible.
- **Aucune hauteur forcée sur le hero.** Une section calée sur `100svh` et pas
  assez remplie fabrique un trou au milieu ; elle prend donc la hauteur de son
  contenu (649–845 px sur un écran de 900), et le bandeau braise dépasse
  toujours en bas — c'est lui qui appelle le défilement.
- Du mouvement partout, mais discret : titres qui montent derrière un masque,
  bandeau braise dont la vitesse suit le défilement, rails horizontaux pilotés
  par le scroll, jauge de progression et boutons magnétiques.
- Le morceau de bravoure : **le mur**. Un plein écran où vingt-quatre photos
  du restaurant défilent en six colonnes de largeurs inégales et décalées en
  hauteur, à des vitesses et dans des sens alternés, derrière la baseline
  « Le goût qui *rassemble* ». Les colonnes montent en place en cascade à
  l'entrée dans la vue, puis le défilement ne s'arrête plus. Il tient en
  **un seul écran** — on ne scrolle pas pour le traverser — et repose
  uniquement sur un `transform` animé par le compositeur, sans un seul calcul
  par frame côté JavaScript : **16,6 ms médians mesurés, soit 60 ips pleins**.
  L'irrégularité (largeurs, décalages, vitesses) est entièrement portée par la
  mise en page, qui ne coûte rien à l'animation — une inclinaison du mur,
  essayée d'abord, coûtait 1,7 ms par frame et a donc été abandonnée.
- **Aucun burger perdu en route.** À la souris, les douze sont sur deux rangées
  de six qui glissent en sens inverse. La course d'une rangée se joue pendant
  que ses photos sont entières à l'écran, avec un temps d'arrêt à chaque bout :
  vérifié de 1280×720 à 2560×1300, chacun passe en entier. L'inertie est
  calculée au temps écoulé, donc identique à 30, 60 ou 120 images par seconde.
- **La fin déborde.** Le Seguin, détouré (`img/plats/seguin-detoure.webp`), sort
  du cadre noir et mord sur la section du dessus. Il monte et se redresse en
  arrivant.
- **Jours fériés.** Le site calcule les onze fériés français (Pâques compris) et
  affiche « Jour férié · appelez avant de venir » au lieu d'« Ouvert » ; une
  ligne sous les horaires prévient sept jours avant. Si le restaurant donne ses
  vrais horaires de fêtes, c'est dans `getStatus` (`js/main.js`).
- **Clavier et menu.** Toutes les photos s'agrandissent aussi au clavier ; le
  menu du téléphone occupe tout l'écran et fige la page derrière.
- **Commander reste sous le pouce.** Sous 900 px, une barre fixe « Appeler /
  Uber Eats » prend le relais dès que le bouton du hero est passé, et s'efface
  devant l'appel final.
- **Lisibilité** : tous les textes courants passent 4,5:1. La braise en petit
  sur crème utilise une teinte plus soutenue (`--ember-ink`) ; la braise pure
  est réservée aux grands corps, au logo et aux boutons.
- **Poids** : photos en WebP, à la taille où elles servent. Au chargement,
  ~1,6 Mo sur ordinateur (3,3 avant) et ~1 Mo sur téléphone (2,3 avant).
- Inversion sombre sur la section « La carte » pour faire ressortir les photos.
  Le rail donne l'appétit, la **carte complète** juste en dessous donne la
  lisibilité : les douze burgers numérotés sur deux colonnes, composition et
  double prix, sans un seul geste de défilement. Elle est **générée depuis le
  rail**, donc les deux ne peuvent pas diverger.
- 100 % **HTML/CSS/JS vanilla**, zéro dépendance, mobile d'abord,
  `prefers-reduced-motion` respecté.

## Structure

| Section | Contenu |
|---|---|
| Hero | Horaires du jour et adresse sur une ligne, le titre découpé dans la photo, appeler / voir la carte, les trois best-sellers qui pilotent la photo du titre |
| Bandeau | Marquee braise qui réagit au défilement |
| La maison | Présentation + 3 points |
| Le mur | Plein écran : 24 photos défilent en 6 colonnes inégales derrière la baseline (défilement figé si le mouvement est réduit) |
| La carte | 12 burgers en photos (rail), puis **la carte complète** : les 12 numérotés, composition et prix (burger seul / menu), tout visible d'un coup ; puis chicken, salades, accompagnements, desserts, menu enfant |
| Le restaurant | Rail de photos du lieu |
| Les avis | La note Google en très grand, et le lien vers les avis. **Aucune citation** tant qu'on n'a pas de vrais avis |
| Nous trouver | Adresse, téléphone, horaires avec badge ouvert / fermé / férié |
| Final | Appel à l'action sur fond sombre, burger détouré qui sort du cadre, pied de page |

Sur écran tactile, les rails se parcourent au doigt (`scroll-snap`) ; à la souris,
ils glissent au fil du défilement. En mouvement réduit ou sans JavaScript, ils
se parcourent à l'ascenseur.

## Lancer en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Sources

Toutes les informations de la carte (noms, descriptions, prix), les horaires,
le téléphone et les photos proviennent du site officiel **familyzz.fr** et du
compte **@familyzz94**. Les photos sont la propriété de Family'zz : elles sont
utilisées ici pour une proposition de site destinée au restaurant, et doivent
être retirées ou autorisées par lui avant toute mise en ligne publique.

La note de 4,9 (66 avis) vient de Google Maps, à la date de la capture fournie :
à revérifier avant une mise en ligne. Les citations d'avis qui figuraient dans
les premières versions avaient été rédigées pour la maquette ; elles ont été
retirées. N'en remettre que de vraies, copiées mot pour mot.

Les best-sellers suivent le classement « le plus aimé » d'Uber Eats :
L'Auvergnat, Classic Cheese, Smash.
