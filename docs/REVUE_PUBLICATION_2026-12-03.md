# Revue de publication — Armelle Mourier · 3 décembre 2026

**Statut : prévisualisation uniquement, pas de mise en production autorisée.**

## Direction artistique
- Accueil éditorial bleu nuit / papier, titre ample, composition typographique explicite si aucun visuel réel.
- Aucun tableau synthétique attribué à Armelle. Le dépôt contient 12 fiches et aucun fichier de photographie dans les répertoires d'œuvres au moment du contrôle.
- Chaque photographie réelle doit être fournie ou autorisée par la titulaire des droits, avec crédit, alt fidèle, dimensions et statut confirmés. Utiliser des versions web optimisées (WebP/JPEG, retirer les métadonnées EXIF sensibles). Vérifier portrait et couverture.
- Galerie : image entière, sans recadrage des œuvres, cartels explicites et affichage sans JavaScript. Conserver les données et le CMS existants.

## Garde-fous et obligations françaises
| Sujet | Contrôle avant mise en ligne |
| --- | --- |
| Éditeur | Confirmer nom/statut juridique exact, mention EI si applicable, domiciliation professionnelle publiable, email, téléphone, inscription/identifiant selon activité, TVA si applicable et direction de publication. Ne pas publier des données personnelles non autorisées. |
| Hébergeur | Vérifier entité contractante, adresse et téléphone auprès de Vercel ; vérifier la compatibilité du forfait avec un site professionnel/commercial. |
| RGPD | Vérifier qui est responsable, quels prestataires accèdent aux données, journalisation, rétention, transferts et garanties ; renseigner les champs CMS. Proposition : limiter les simples demandes à 12 mois après dernier échange, à confirmer, et distinguer les pièces soumises aux obligations légales. Tenir un registre des traitements et définir une procédure de droits. |
| Traceurs | Contrôler réseau et stockage sur la version déployée, y compris les réglages Vercel ; aucune police distante ni vidéo intégrée côté pages publiques dans cette révision. Si traceur non exempté, consentement préalable et refus aussi simple. |
| Propriété intellectuelle | Autorisation sur les œuvres, photos, portrait, couverture, textes, citations, crédits et licences. La vente du support ne transfère pas automatiquement les droits d'auteur. |
| Prix et vente | Le parcours est une demande d'information sans engagement, sans panier ni paiement, réservation automatique désactivée. Ne pas présenter une offre commerciale avec un prix fixé dissimulé ; renseigner prix réels TTC, frais et conditions avant offre/contrat, confirmer disponibilités. Si vente professionnelle aux consommateurs (y compris par email), prévoir informations précontractuelles, CGV applicables, garanties, médiateur désigné et coordonnées, droit de rétractation de 14 jours en principe pour vente à distance (exceptions légales appréciées au cas par cas, notamment sur mesure véritable), formulaire et modalités. Examiner l'obligation de fonctionnalité de rétractation si contrat conclu via interface en ligne. |
| Accessibilité | Contraste, zoom, clavier, focus, images alt, absence de mouvement imposé ; tester réellement. Vérifier champ d'application des obligations d'accessibilité du commerce électronique et éventuelle exemption microentreprise de services. |
| Sécurité | Vérifier HTTPS, protection des previews, authentification CMS effective, droits minimum, absence de secrets et état des routes cockpit : noindex ne constitue pas une protection d'accès. Aucun paramètre de production ni permission modifié. |

La case releaseReviewed est volontairement fausse. Le noindex protège le référencement, pas la confidentialité ; le contrôle de publication doit rester humain. Ne pas fusionner avant validation du rendu, des tests et des éléments légaux. Ne pas cocher la case sans validation réelle.

## Recette
- npm ci ; npm run validate (CI existante). Vérifier compilation et pages.
- Mobile 320/390 px, tablette, bureau ; clavier seul ; zoom 200 % ; JS désactivé.
- Vérifier galerie, liens détail, contact direct et préremplissage, liens externes, photos réelles intégrales, absence de requêtes tierces non nécessaires.
- Contrôler l'admin Decap (authentification et circuit de publication) sans modifier les permissions.
- Vérifier statut de la preview et configuration de déploiement avant communication à Armelle.

## Sources publiques consultées
- https://entreprendre.service-public.gouv.fr/vosdroits/F37351 — mentions obligatoires (vérifié 13/10/2026).
- https://www.cnil.fr/fr/passer-laction/rgpd-les-premieres-etapes
- https://www.cnil.fr/fr/cookies-et-autres-traceurs/que-dit-la-loi
- https://entreprendre.service-public.gouv.fr/vosdroits/F23455 — vente à distance.
- https://entreprendre.service-public.gouv.fr/vosdroits/F33338 — médiation.
- https://www.economie.gouv.fr/entreprises/gerer-son-entreprise-au-quotidien/gerer-un-commerce/professionnels-quelles-sont-vos-obligations-en-matiere-daffichage-des-prix
- https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/professionnels-vos-produits-et-services-doivent-etre-conformes-la-directive-accessibilite
- https://vercel.com/legal

Cette revue n'est pas une certification juridique ; les faits propres à l'artiste et au déploiement restent à valider.

## Ajout — cockpit et sécurité (même PR)

Le cockpit ne publie ni ne stocke de données de formulaire. Il prépare des ZIP locaux de contenu, avec images réencodées ; il ne constitue pas un espace privé authentifié. Ne pas y traiter de dossiers clients. /admin reste inactif tant qu'aucune authentification nominative n'est vérifiée. Le code historique du cockpit est conservé sans route publique dédiée. Les en-têtes CSP, protection contre l'intégration en iframe, nosniff et politique de référent sont prévus dans vercel.json ; confirmer leur application réelle au déploiement. La CSP garde unsafe-inline pour les styles/scripts Astro existants : mesure de réduction du risque, non protection complète contre XSS.

La garde de compilation Vercel refuse une production si canRelease(settings) est faux lorsque VERCEL_ENV ou VERCEL_TARGET_ENV signale production. Vérifier la disponibilité de ces variables et la protection réelle des previews dans Vercel. Le canal contenu ne fusionne plus automatiquement, exclut les réglages juridiques, code, workflows et médias actifs ; il exige une revue humaine. Le workflow Claude exclut contenu. La case de revue légale reste à false. Aucune permission ni configuration de production modifiée. Les routes et la branche restent non indexées, mais cela ne contrôle pas les accès.

Références : https://docs.github.com/en/actions/reference/security/secure-use ; https://www.cnil.fr/fr/guide-de-la-securite-des-donnees-personnelles ; https://vercel.com/docs/project-configuration#headers .

### Dépendances et décision de mise en production

Le journal CI du commit 75a729e signale **19 alertes npm : 7 modérées, 11 élevées, 1 critique**. Elles préexistaient dans le lockfile non modifié par cette révision. La présence d'un avis ne démontre pas à elle seule une exploitabilité du site statique. Un job d'audit séparé détaille les avis, avec contrôle complet et hors dev ; toute alerte élevée ou critique non traitée bloque la décision humaine de mise en production. Pas de npm audit fix --force : analyser les chemins de dépendance, la portée (build ou navigateur), les correctifs compatibles et revalider. Le build de production non approuvé est également testé avec VERCEL_ENV=production simulé dans la CI.

## Ajout — autonomie éditoriale et atelier virtuel

- Masquage réversible : le champ visible=false exclut une œuvre des listes, pages détail, SEO, contact prérempli et atelier virtuel. Ce n'est pas une suppression ni une mesure de confidentialité : les JSON et photos peuvent demeurer dans le dépôt public, l'historique, les caches et le cockpit non authentifié. Aucun contenu privé ne doit y être déposé.
- Apparence : palettes, densité, signature et texture par valeurs prédéfinies ; aucun code CSS éditable ; réglages juridiques exclus du canal contenu. Contrôler contrastes de chaque variante et mobile avant livraison.
- Assistant de l'atelier : guide local par règles, pas de modèle génératif ni d'envoi de messages ; réponses déterministes et liens vers actions réelles.
- Atelier virtuel : mise en situation en perspective CSS, dimensions H × L à confirmer, photo personnelle traitée localement, pas de caméra, pas de service tiers ni conservation. La simulation n'est pas de la RA ou une mesure garantie. Ajouter uniquement des photos d'œuvres autorisées. Évaluer les performances et les limites de rendu des couleurs.
- Le verrou juridique, l'audit npm bloquant pour la revue et la protection des accès restent inchangés.
