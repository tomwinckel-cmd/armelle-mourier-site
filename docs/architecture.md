# Architecture — site d'Armelle Mourier

> Document de référence (novembre 2026). Remplace les anciennes notes
> « cockpit » / « Decap » archivées dans `docs/archive/`.

## En une phrase

Un site Astro statique, avec contenu JSON. Le cockpit local prépare des dossiers ZIP ; Tom intègre leur contenu après vérification. Decap est une possibilité future, non authentifiée à ce jour.

## Circuit de publication (révision sécurité, décembre 2026)

1. Armelle prépare une fiche et télécharge un ZIP dans /cockpit. Aucun envoi automatique.
2. Tom vérifie les fichiers, les droits et les données, puis les intègre à une branche de travail (contenu une fois cette révision fusionnée).
3. Le workflow publication-contenu contrôle les chemins autorisés, les images et les JSON avec la politique de main, puis exécute les tests. Son jeton est en lecture seule.
4. Une PR contenu → main est ouverte par le propriétaire ; la CI validation contrôle à nouveau le périmètre, la compilation et les tests.
5. Validation humaine du rendu et du juridique, puis fusion manuelle. Vercel construit la production seulement si la revue juridique est renseignée et explicitement approuvée.

La branche contenu ne peut pas modifier le code, les workflows ou les réglages légaux dans ce circuit. L'exécution du workflow de synchronisation reste sur main ; elle ne déclenche plus de fusion automatique. Le workflow Claude exclut contenu. Ces contrôles ne remplacent pas une restriction des droits GitHub ; les personnes ayant un accès en écriture doivent rester de confiance. Aucun réglage GitHub ou Vercel n'est modifié par cette PR.

## Où vit chaque contenu

| Contenu | Fichier(s) | Collection de l'admin |
|---|---|---|
| Œuvres | `src/data/artworks/<slug>.json` | Œuvres |
| Expositions | `src/data/exhibitions/<id>.json` | Expositions |
| Textes (accueil, page Œuvres, biographie, démarche, Bleu Cendres) | `src/content/textes/*.json` | Textes des pages |
| E-mail, réseaux, manifeste, mentions légales | `src/data/settings/site.json` | Réglages → Site & mentions légales |
| Vente douce (prix affichés, boutons, objets du contact) | `src/data/settings/shop.json` | Réglages → Vente douce |
| Photos | `public/uploads/` (œuvres : `public/uploads/oeuvres/`) | glisser-déposer |

Les modules TypeScript (`src/data/*.ts`, `src/content/*.ts`) **lisent** ces
fichiers, les normalisent (champ vide = non renseigné) et exposent une API
stable aux pages. Ils ne contiennent plus de texte éditorial.

**Restent dans le code, volontairement** : menu, mots-clés SEO, identité
technique, garde-fous commerciaux (pas de paiement en ligne), hébergeur
(mentions légales).

## Règles de robustesse (à conserver)

- **Rien d'obligatoire de technique pour Armelle** : slug, identifiant, année
  d'exposition, date affichée et texte alternatif se déduisent si vides.
- **Aucun prix inventé** : sans prix → « Prix sur demande ».
- **Une œuvre vendue** n'apparaît pas dans « Disponibles » (déduit du statut).
- **Photos** : versions web uniquement, jamais la HD (protection des œuvres).
- **Aucun secret** dans le dépôt (public) : identifiants de connexion et clés
  vivent dans les réglages GitHub / Vercel / du service de connexion.

## Connexion d'Armelle à l'éditeur

Le cockpit est opérationnel pour la préparation locale et l'export, pas pour l'enregistrement distant. /admin explique l'état réel et n'exécute aucun script CDN. La configuration Decap est conservée ; local_backend est désactivé dans la version publique. Une connexion nominative via un fournisseur approuvé, limitée au dépôt et testée sur un contenu fictif, reste à mettre en place avec Armelle. Ne pas fournir de PAT au navigateur ni créer de faux écran de connexion.

## Préservation des travaux antérieurs

Le grand prototype CockpitDashboard.astro et ses données restent dans le dépôt, sans exposition sur les routes publiques. /cockpit-roadmap redirige vers /cockpit. Les anciens outils de facturation, preuve, catalogue et réseaux sociaux restent à réintroduire au besoin, uniquement après revue de leur usage et des données.

## Vérifications

- CI `validation` : `npm ci` → `astro check` → `astro build` sur chaque PR.
- La même validation conditionne chaque publication de contenu. Une approbation humaine est désormais nécessaire.
- Les migrations de données se vérifient par comparaison stricte des données
  exposées aux pages, avant / après.

## Dette de sécurité des dépendances

Le workflow de validation comprend un job distinct d'audit npm (ensemble du lockfile et hors dev) et un test de refus de build de production tant que la revue légale n'est pas renseignée. Les avis élevés et critiques restent bloquants pour l'approbation humaine, même si les tests fonctionnels réussissent. Ne pas forcer une mise à jour majeure sans recette.

## Autonomie éditoriale V3

Le cockpit propose le masquage réversible, des palettes prédéfinies dans src/data/settings/appearance.json et un assistant local. Les dossiers ZIP restent le circuit de repli. Le champ visible agit sur toutes les pages et le sitemap, mais ne rend pas les fichiers du dépôt confidentiels. L'atelier virtuel est public et n'envoie pas de photo de la pièce. Aucun modèle ou service 3D tiers n'est chargé.
