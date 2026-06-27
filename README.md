# Project Date — Conversion Next.js

Conversion technique du fichier HTML original vers un projet Next.js (App Router + TypeScript),
**sans aucune modification de design, CSS, HTML ou JS**.

## Démarrage

```bash
npm install
npm run dev
```

Puis ouvrir http://localhost:3000

## Déploiement Vercel

```bash
vercel
```

ou en connectant le repo directement sur vercel.com (aucune configuration supplémentaire requise).

## Méthode de conversion (fidélité garantie)

Pour garantir un rendu **strictement identique au pixel** et un comportement JS **strictement
identique**, ce projet n'a pas retranscrit le HTML/CSS/JS à la main en JSX/React idiomatique
(ce qui aurait introduit un risque de divergence). À la place :

- **`app/globals.css`** — copie exacte (byte pour byte) du bloc `<style>` du fichier original.
- **`public/project-date.js`** — copie exacte (byte pour byte) du bloc `<script>` du fichier
  original, servi en fichier statique et chargé via `next/script` (`strategy="afterInteractive"`),
  donc exécuté par le navigateur sans transpilation ni transformation.
- **`app/screens-markup.json`** — contient le HTML interne exact (byte pour byte) de la div
  `#app` du fichier original, injecté dans `app/page.tsx` via `dangerouslySetInnerHTML` afin de
  préserver à 100% la structure DOM, les attributs, les `onclick="..."` inline, et les SVG.
- **`app/layout.tsx`** — recrée le `<head>` (title, viewport) via les conventions Next.js
  (`metadata`/`viewport` exports), produisant un HTML de tête équivalent à l'original.

Cette approche a été vérifiée par comparaison automatisée (Playwright + diff pixel) entre le
fichier HTML original et la reconstruction : le contenu CSS/HTML/JS est confirmé identique
caractère pour caractère, et le rendu visuel est confirmé pixel-identique (à l'exception du bruit
inévitable lié au timing des animations CSS infinies, qui varie aussi entre deux ouvertures du
fichier original lui-même).

## Structure

```
app/
  layout.tsx          ← head (title, viewport) + import du CSS global
  page.tsx             ← injecte le HTML exact + charge le script exact
  globals.css          ← CSS original, inchangé
  screens-markup.json  ← HTML original (10 écrans), inchangé
public/
  project-date.js      ← JS original, inchangé
package.json
tsconfig.json
next.config.ts
```

Aucun fichier ni composant superflu n'a été conservé : c'est l'intégralité du projet.
