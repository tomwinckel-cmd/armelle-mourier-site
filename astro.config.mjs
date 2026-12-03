import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { readFileSync } from 'node:fs';
import { canRelease } from './src/lib/release-policy.mjs';

// Refus explicite des builds Vercel de production non approuvés.
// La preview et la CI restent disponibles pour la recette.
if (process.env.VERCEL_ENV === 'production' || process.env.VERCEL_TARGET_ENV === 'production') {
  const settings = JSON.parse(readFileSync(new URL('./src/data/settings/site.json', import.meta.url), 'utf8'));
  if (!canRelease(settings)) throw new Error('Publication bloquée : compléter et faire valider la revue juridique avant la mise en production.');
}

// URL canonique du site (SEO, plan du site, robots.txt, partage).
// Ordre de priorité :
//  1. SITE_URL, si elle est définie (variable d'environnement Vercel ou locale) ;
//  2. le domaine de production fourni par Vercel au build
//     (VERCEL_PROJECT_PRODUCTION_URL) : il bascule TOUT SEUL sur le nom de
//     domaine dès qu'il est ajouté au projet Vercel — aucune modification ici ;
//  3. sinon (CI, poste local) l'adresse vercel.app actuelle.
const SITE_URL =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'https://armelle-mourier-site.vercel.app');

// https://astro.build
export default defineConfig({
  site: SITE_URL,
  vite: {
    define: { 'import.meta.env.PUBLIC_SITE_PREVIEW': JSON.stringify(process.env.VERCEL_ENV === 'preview' ? 'true' : 'false') },
  },
  integrations: [
    tailwind({ applyBaseStyles: false }), // on garde la main sur le CSS de base
  ],
  build: {
    inlineStylesheets: 'auto',
  },
});
