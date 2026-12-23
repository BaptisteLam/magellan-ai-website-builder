# Magellan

**Create your website with AI, from a single prompt.**

[![Magellan home page](docs/screenshot.png)](https://magellanlabs.vercel.app)

**[View the live site](https://magellanlabs.vercel.app)**

Magellan generates a website from a one-sentence description. You then edit it by chatting with the AI, and publish it.

## Features

- Website generation and editing through chat
- Built-in code editor (Monaco) and session preview
- Publishing to Cloudflare or Netlify, with custom domains
- Stripe payments
- Accounts, dashboard and public projects

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · shadcn/ui · Supabase · Cloudflare · Stripe

## Run locally

```bash
git clone https://github.com/BaptisteLam/magellan-ai-website-builder.git
cd magellan-ai-website-builder
npm install
cp .env.example .env   # add your Supabase and VibeSDK keys
npm run dev
```

Database migrations are in `supabase/migrations/`.
