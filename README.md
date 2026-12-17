# Family'zz — Site vitrine

Site one-page pour **Family'zz**, restaurant de burgers à Sucy-en-Brie
(21 place Sainte-Bernadette, 94370 — à côté de l'Auchan). 01 45 90 76 24.

> **À savoir :** le restaurant a son propre site officiel, **familyzz.fr**.
> Ce projet est une proposition de site alternative. Le contenu (carte, prix,
> horaires) et les photos en proviennent — voir « Sources » plus bas.

## Direction artistique — « Braise »

- Crème (`#f4f0e8`), encre (`#141210`), un seul accent braise (`#ef4116`).
- Une seule famille typographique, **Archivo** en largeur expansée
  (`font-variation-settings: "wdth" 112, "wght" 720`) pour les très grands titres ;
  libellés en **JetBrains Mono**.
- Du mouvement partout, mais discret : révélation d'ouverture (~1,2 s), titres
  qui montent derrière un masque, bandeau braise dont la vitesse suit le
  défilement, rails horizontaux pilotés par le scroll, jauge de progression
  et boutons magnétiques.
- Le morceau de bravoure : **le montage**. Une section épinglée où le Family'zz
  se construit couche par couche au rythme du défilement — pain, sauce, bœuf,
  emmental, poulet pané, pickles, oignons, tomates, salade, chapeau. Chaque
  pièce arrive de son côté en tournant et se pose à sa place, son nom s'inscrit
  dans la liste au même instant, et le prix tombe une fois le burger fermé.
  Tout est calculé à partir d'une seule valeur, l'avancée dans la section, dans
  la boucle d'animation commune (60 ips mesurés). Le burger est un SVG dessiné
  à la main, donc net à toutes les tailles et à peu près sans poids.
- Le hero est tenu par un panneau photo pleine hauteur : quatre visuels du
  restaurant qui se succèdent lentement (dérive façon Ken Burns), et qui
  basculent sur le burger survolé dans la liste « Les plus pris ».
- Inversion sombre sur la section « La carte » pour faire ressortir les photos.
- 100 % **HTML/CSS/JS vanilla**, zéro dépendance, mobile d'abord,
  `prefers-reduced-motion` respecté.

## Structure

| Section | Contenu |
|---|---|
| Hero | Nom en très grand, état ouvert/fermé en direct, appeler / voir la carte, les trois burgers les plus pris, les chiffres clés, panneau photo |
| Bandeau | Marquee braise qui réagit au défilement |
| La maison | Présentation + 3 points |
| Le montage | Séquence épinglée : le Family'zz s'assemble couche par couche (burger déjà monté si le mouvement est réduit) |
| La carte | 12 burgers en photos (rail), puis chicken, salades, accompagnements, desserts, menu enfant |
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
