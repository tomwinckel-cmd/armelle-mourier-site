# Autonomie Armelle V3 — 3 décembre 2026

## Choix de conception
Armelle ne doit pas apprendre Git, les formats 3D ou le paramétrage d'une IA.
Un clic pour afficher/masquer une toile, trois ambiances, un guide qui conduit vers les actions, un bouton d'essayage mural. Pas de nouvelle dépendance npm.

### Ce qui existe
- Masquage réversible, pas de suppression des fichiers ; statut de vente distinct.
- Trois palettes, signature, densité, texture, aperçu et dossier de réglages.
- Guide conversationnel local à règles ; aucun LLM exécuté et aucun message envoyé.
- Atelier virtuel CSS : perspective orientable, mur fictif ou photo frontale locale calibrée par une largeur réelle. Dimensions H × L de la fiche à confirmer. Formats inconnus : aucun format par défaut. Sans photo d'œuvre, rectangle neutre.
- Export ZIP puis intégration et revue humaine ; l'authentification CMS n'est pas activée.

## Cible clé en main : un seul compte et une seule porte
Une authentification nominative et un éditeur relié au canal de contenu sont encore nécessaires pour que l'artiste puisse enregistrer à distance de façon autonome. Ne pas confondre UX locale et accès d'écriture. 
- Sveltia CMS, open source : conserve une grande partie du schéma Decap, OAuth via GitHub App limitée au seul dépôt ; nécessite relais d'authentification, installation approuvée, compte et permissions à tester. Pas de PAT dans le navigateur.
- Pages CMS, MIT : formulaires et invitation par email, mais les restrictions de branche et rôles granulaires de l'offre hébergée sont Pro. Ne pas autoriser l'app gratuite sur ce dépôt sans démontrer que l'artiste ne peut pas écrire sur main ni modifier le code/légal. Alternative : dépôt de contenu séparé ou fournisseur offrant un périmètre démontré, après accord.
- Garder le parcours ZIP tant que les tests d'accès, révocation, conflit et publication n'ont pas réussi. Ne pas activer de nouvelle infrastructure ou abonnement sans accord.

## IA locale : progression
Le guide déterministe suffit pour la plupart des tâches. Une IA générative optionnelle pourrait reformuler une description écrite par l'artiste ou proposer un texte d'exposition à relire. WebLLM (WebGPU) ou Transformers.js (WebGPU/WASM) à évaluer en bac à sable : poids de téléchargement, licence des poids, français, compatibilité mobile, temps de réponse et mémoire, confidentialité. Ne jamais inventer biographie, dimensions, prix ou disponibilité. Aucun pouvoir de publication, accès au dépôt, réseau ou stockage par défaut. Un modèle n'est pas installé dans cette révision.

## Galerie et RA : approche progressive
1. Le simulateur mural actuel ne demande pas de caméra, de WebGL ni de GLB.
2. Galerie immersive : explorer des salles en 3D CSS/Three.js avec navigation et parcours textuel équivalent, uniquement après ajout des photographies et résolution de la dette npm.
3. RA véritable : générer automatiquement un GLB par œuvre à partir d'une photographie et des dimensions confirmées (surface plane ou cadre simple, unités mètres). model-viewer auto-hébergé et versionné, ar-placement=wall, ar-scale=fixed, génération USDZ à la volée possible avec Quick Look. Tester placement vertical, rendu, Android et iOS, prévoir un bouton de retour au simulateur mural. Scene Viewer et Quick Look ne sont pas universels. Ne pas supposer que la caméra et les permissions fonctionneront avec la CSP actuelle.
4. Si nécessaire seulement : Three.js/Babylon.js pour une galerie immersive, 8th Wall (transition open source depuis février 2026) pour des interactions RA avancées ; vérifier licence de chaque composant et coûts de maintenance.

Aucun modèle 3D/RA natif ni moteur LLM n'est installé par cette PR. L'essayage est une simulation de proportions, pas un outil de mesure. Le site conserve la revue juridique, le blocage de production et l'audit des dépendances ; pas de mise en production.

## Documentation vérifiée
- https://modelviewer.dev/docs/ — modes AR, placement mural, échelle fixe, génération USDZ.
- https://web-platform-dx.github.io/web-features-explorer/features/webxr-ar/ — disponibilité limitée de WebXR AR.
- https://8thwall.org/ — transition open source, retrait de la plateforme hébergée.
- https://webllm.mlc.ai/docs/user/get_started.html — moteur local WebGPU.
- https://pagescms.org/docs/how-it-works/ ; https://pagescms.org/pricing/ ; https://pagescms.org/docs/guides/roles/ — édition et restrictions.
- https://sveltiacms.app/docs/backends/github ; https://github.com/sveltia/sveltia-cms-auth — authentification.
