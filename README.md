# Magellan

**Crée ton site web avec l'IA, en un prompt.**

[![Page d'accueil de Magellan](docs/screenshot.png)](https://magellanlabs.vercel.app)

**[Voir le site en ligne](https://magellanlabs.vercel.app)**

Magellan génère un site à partir d'une description en une phrase. On le modifie ensuite en discutant avec l'IA, puis on le publie.

## Ce que contient le projet

- Génération et modification de sites par chat
- Éditeur de code intégré (Monaco) et aperçu de session
- Publication vers Cloudflare ou Netlify, avec domaine personnalisé
- Paiement par Stripe
- Comptes, tableau de bord et projets publics

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Supabase · Cloudflare · Stripe

## Lancer en local

```bash
git clone https://github.com/BaptisteLam/magellan-ai-website-builder.git
cd magellan-ai-website-builder
npm install
cp .env.example .env   # renseigner les clés Supabase et VibeSDK
npm run dev
```

Les migrations de la base sont dans `supabase/migrations/`.
