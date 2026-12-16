# Family'zz — Site vitrine

Site one-page pour **Family'zz**, restaurant de burgers à Sucy-en-Brie
(21 Place Sainte-Bernadette, 94370 — à côté de l'Auchan).

## Direction artistique — « Papier & Braise »

Parti pris : **simple et efficace**. Pas d'illustration de produit, pas de
carte interactive — la carte est montrée telle quelle, en une seule photo.

- Fond crème (`#f3efe8`), encre profonde (`#171310`), un seul accent braise (`#d94f1e`).
- Une seule famille typographique (**Archivo**) en très grand format, filets fins,
  libellés en mono (**JetBrains Mono**).
- Mouvement discret : révélation d'ouverture d'environ 1 seconde, apparitions au
  défilement, rien d'autre. `prefers-reduced-motion` respecté.
- 100 % **HTML/CSS/JS vanilla**, zéro dépendance, pensé mobile d'abord.

## Structure

| Section | Contenu |
|---|---|
| Hero | Nom en très grand, accroche, commander / itinéraire |
| Bandeau de faits | Note Google, horaires du jour, adresse, services |
| 01 — La maison | Texte de présentation + 3 points |
| 02 — La carte | **La photo de la carte**, agrandissable, + lien Uber Eats |
| 03 — Les avis | 3 avis Google |
| 04 — Nous trouver | Adresse, itinéraire, horaires avec état ouvert/fermé en direct |
| Final | Appel à l'action sur fond sombre + pied de page |

## Ajouter la photo de la carte

Déposer le fichier dans `img/carte.jpg` (voir `img/README.md`).
Tant qu'il est absent, un cadre d'attente s'affiche automatiquement à sa place.

## Lancer en local

```bash
python3 -m http.server 8000
# puis ouvrir http://localhost:8000
```

## Données réelles vs indicatives

**Réelles** (Google Maps / Uber Eats) : nom, adresse, note 4,9★ (66 avis),
services (sur place / à emporter / livraison), lien de commande Uber Eats,
fourchette de prix des menus (10 € à 17,50 €).

**Indicatifs, à confirmer par le restaurant** : les horaires (liste et badge
ouvert/fermé, définis dans `js/main.js`) et le texte des avis, reformulés dans
l'esprit des retours Google.
