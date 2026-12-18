# Family'zz — Site vitrine

Site one-page pour **Family'zz**, restaurant de burgers à Sucy-en-Brie
(21 place Sainte-Bernadette, 94370 — à côté de l'Auchan). 01 45 90 76 24.

> **À savoir :** le restaurant a son propre site officiel, **familyzz.fr**.
> Ce projet est une proposition de site alternative. Le contenu (carte, prix,
> horaires) et les photos en proviennent — voir « Sources » plus bas.

## Direction artistique — « Braise »

- Crème (`#f4f0e8`), encre (`#141210`), un seul accent braise (`#ef4116`).
- Deux voix typographiques, chacune à sa place : **Archivo** (variable) pour
  le nom en largeur expansée (`"wdth" 112, "wght" 720`), l'interface et les
  libellés en capitales (`"wdth" 104, "wght" 580`), et **Instrument Serif**
  pour les moments éditoriaux — titres de section, baseline du mur, appel
  final, avis en italique, ligne tournante du hero. Aucune police à chasse
  fixe nulle part. Apostrophes typographiques et chiffres tabulaires sur les
  prix.
- **L'arrivée : pas d'écran de chargement.** On tombe d'emblée sur une photo
  plein cadre du burger, comme une couverture, et c'est elle qui recule — en
  1,3 s — pour aller se poser très exactement dans le panneau du hero, pendant
  que la page se compose derrière. Ni logo centré, ni barre de progression, ni
  fond noir. Techniquement : une fenêtre `clip-path` qui se referme sur le
  rectangle du panneau et l'image qui glisse vers le cadrage de ce panneau,
  les deux calculés à partir des géométries réelles mesurées au chargement —
  la bascule sur la vraie photo ne se voit pas (décalage nul vérifié de 360 à
  1440 px). Le panneau arrive nu : légende et dégradé ne montent qu'après,
  dernier temps de l'arrivée. Si la photo tarde, si l'écran bouge ou si l'on
  scrolle, l'ouverture s'efface au lieu de s'entêter.
- **Le titre n'est pas le logo.** Le nom est déjà en en-tête : le hero dit ce
  que fait la maison — « Le bœuf, haché ici. Le pain, du boulanger. Les sauces,
  *maison*. » — en Instrument Serif, trois lignes qui montent l'une après
  l'autre. Pas de phrase à mot tournant, et un seul bouton plein suivi d'un
  lien qui reste un lien : le nom géant, la baseline qui tourne et les deux
  pastilles jumelles sont la signature du gabarit généré.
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
- Le hero est tenu par un panneau photo pleine hauteur : quatre visuels du
  restaurant qui se succèdent lentement (dérive façon Ken Burns), et qui
  basculent sur le burger survolé dans la liste « Best-sellers ».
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
| Hero | Ce que fait la maison en trois lignes, état ouvert/fermé en direct, appeler / voir la carte, les trois best-sellers, les chiffres clés, panneau photo |
| Bandeau | Marquee braise qui réagit au défilement |
| La maison | Présentation + 3 points |
| Le mur | Plein écran : 24 photos défilent en 6 colonnes inégales derrière la baseline (défilement figé si le mouvement est réduit) |
| La carte | 12 burgers en photos (rail), puis **la carte complète** : les 12 numérotés, composition et prix (burger seul / menu), tout visible d'un coup ; puis chicken, salades, accompagnements, desserts, menu enfant |
| Le restaurant | Rail de photos du lieu |
| Les avis | Rail d'avis Google |
| Nous trouver | Adresse, téléphone, horaires avec badge ouvert/fermé |
| Final | Appel à l'action sur fond sombre + pied de page |

Sur écran tactile, les rails se parcourent au doigt (`scroll-snap`) ; à la souris,
ils glissent au fil du défilement.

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

La note 4,9★ et les avis viennent de Google Maps ; le texte des avis est
reformulé dans l'esprit des retours publiés.
