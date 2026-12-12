# CLAUDE.md — Une Rose Un Espoir (URUE)

Contexte pour toutes les sessions Claude dans ce projet.

## Projet

**Nom** : Une Rose Un Espoir (URUE)
**Type** : Site web d'association caritative (lutte contre le cancer), secteur Centre Alsace (vallée de Munster)
**Rôle du dev** : Bénévole — développeur volontaire pour l'association
**Origine** : Initialement développé avec Antigravity (outil Google), repris manuellement

Le site présente l'association, ses actions annuelles (collecte de fonds à moto), les galeries photos/vidéos, les actualités, et un formulaire de contact.

**Notion URUE** : *(lien privé — disponible auprès du mainteneur du projet)*

---

## Stack technique

| Couche | Outil | Version |
|--------|-------|---------|
| Frontend | Astro | v5.17.1 |
| Styling | Tailwind CSS | v4.1.18 |
| Hydration client | React | v19 (islands uniquement) |
| Adapter deploy | @astrojs/vercel | v9.0.4 |
| Polices | @fontsource-variable (Fraunces, Inter), auto-hébergées | v5 |
| CMS headless | Strapi | v5.35.0 |
| DB développement | PostgreSQL via **Neon** (branche `dev`) | — |
| DB production | PostgreSQL via **Neon** | — |
| Email | Resend | v6.9.2 |
| Images CDN | Cloudinary | conditionnel (si `CLOUDINARY_NAME` défini) |
| Frontend deploy | **Vercel** | — |
| Backend deploy | **VPS** (Docker + Traefik, `backend/docker-compose.yml`) | — |

**Hébergement (vérifié le 2026-12-12)** :
- Frontend sur **Vercel** (adapter `@astrojs/vercel`, pas de Dockerfile côté frontend).
- Strapi sur **VPS Hostinger** derrière Traefik (sous-domaine `api.`). L'ancien service Render répond 503.
- Le domaine custom ne sert pas encore le site (DNS et certificats à corriger).

**Note DB** : PostgreSQL **Neon** (migration depuis Render terminée). Branche `dev` dans `backend/.env` en local, branche `main` en prod (credentials dans l'environnement du backend).

---

## Structure du repo

```
uneRoseUnEspoir/
├── frontend/               # Site Astro v5
│   ├── src/
│   │   ├── pages/          # Routes (voir tableau ci-dessous)
│   │   ├── components/     # Header, Footer, CtaBand + ui/ (composants réutilisables)
│   │   ├── layouts/        # Layout.astro (template principal)
│   │   ├── lib/            # strapi.ts, helpers.ts, blocks-renderer.ts, navigation.ts
│   │   └── styles/         # global.css (Tailwind + tokens de design)
│   ├── public/             # logo.svg, favicons
│   ├── astro.config.mjs    # Config Astro (adapter Vercel, React, Tailwind)
│   ├── tsconfig.json
│   └── .env.example        # Template variables d'environnement
│
├── backend/                # CMS Strapi v5
│   ├── src/
│   │   ├── api/            # Content types : articles, editions, galeries, pages, global-settings
│   │   ├── components/     # elements/partenaire (nom, logo, URL)
│   │   ├── seed.ts         # Données de démo (activé avec SEED=true)
│   │   └── index.ts        # Entry point
│   ├── config/             # database.ts, server.ts, plugins.ts, middlewares.ts, api.ts
│   └── .env.example        # Template variables d'environnement
│
├── docs/design/            # Maquette HTML, présentation et logo PDF (non versionnés)
├── .claude/                # Config Claude Code (ce fichier)
├── .editorconfig           # UTF-8, 2 espaces, LF
├── .prettierrc             # semi, singleQuote, tabWidth: 2, plugins Astro + Tailwind
├── ARCHITECTURE.md         # Diagramme architecture headless CMS
└── README.md               # Démarrage rapide (FR)
```

---

## Pages frontend

| Route | Rendu | Menu | État |
|-------|-------|------|------|
| `/` | SSR | logo | Refondu |
| `/secteurs` | SSG | Notre secteur | Refondu |
| `/action` | SSG | L'opération | Refondu |
| `/parcours` | SSG | Le parcours | Refondu |
| `/actualites` + `/[slug]` | SSR | Actualités | Refondu, filtres `?categorie=` |
| `/rejoindre` | SSG + `/api/benevole` | Nous rejoindre | Refondu (pas de formulaire motard) |
| `/partenaires` | SSR + `/api/partenaire` | Partenaires | Refondu |
| `/galeries` | SSR | Galerie | Refondu, groupée par édition |
| `/contact` | SSG + `/api/contact` (Resend) | Contact | Refondu |
| `/mentions-legales` | SSG | footer | Refondu |

Redirections 301 (`astro.config.mjs`) : `/association` et `/secteur` → `/secteurs`, `/operation` → `/action`, `/galerie` → `/galeries`.

---

## Formulaires et e-mail

- Envoi **uniquement** via `frontend/src/lib/mail.ts` (changer de compte Resend ou passer au SMTP OVH se fait là). Variables : `RESEND_API_KEY`, `MAIL_FROM`, `CONTACT_EMAIL`, lues au runtime avec `astro:env` ; jamais en dur ni dans les logs.
- Endpoints : `lib/form-endpoint.ts` (honeypot, consentement, validation), un fichier par formulaire dans `pages/api/`. Choix partagés dans `lib/form-options.ts`.
- Côté pages : `components/ui/Form.astro` + `FormField.astro`. Jamais de « Merci » sans envoi accepté par le fournisseur. Aucun stockage en base.
- Catégories d'articles : `lib/categories.ts` doit rester aligné sur l'enum `categorie` du schéma Strapi.

---

## Design system

Source : `docs/design/` (maquette statique, blocs `data-page="site-*"`). Tokens dans `frontend/src/styles/global.css` (`@theme`) : utiliser les tokens, pas de couleurs en dur ni la palette `rose-*` de Tailwind.

- **Couleurs** : `brand` (#d42a27), `brand-hover` (#a81f1c), `brand-text`, `ink` (#17161a), `ink-soft`, `muted` (#5e5a58), `blue` (#2f63a8), `blue-tint`, `blush` (#fceae8), `blush-deep` (#f3a9a6), `cream` (fond), `sand`, `beige` (#e4dad6), `beige-light` (#e8e2df), `placeholder`, `field`, `night*` (surfaces sombres).
- **Typo** : `font-heading` (Fraunces), `font-sans` (Inter). Tailles `text-display`, `text-h1`, `text-h2`, `text-h3`, `text-stat`, `text-lead`, `text-body`, `text-eyebrow`.
- **Mise en page** : `wrap` (1200px + 24px de marge), `py-section` (80px), point de bascule `nav:` (1200px, menu burger en dessous).
- **Rayons** : `rounded-field` (8), `rounded-box` (12), `rounded-card` (16), `rounded-panel` (20), `rounded-full` (boutons).
- **Ombres** : aucune, la maquette est à plat (bordures `beige`).
- **Composants** (`components/ui/`) : `Button` (`solid` | `outline` | `light`, `onDark`), `SectionHeader` (sur-titre + titre), `PageHero` (bandeau de titre), `Section`, `Card`, `ArticleCard`, `StatItem`, `Placeholder` (visuels « [Photo : …] »).
- **Contenus** : les infos récurrentes ou inconnues sont dans `frontend/src/data/site.ts`. Une valeur vide masque l'élément : jamais de « [à compléter] » visible, sauf les visuels en `Placeholder`.
- **Layout** : bande CTA rouge en fin de page, désactivée avec `showCta={false}` (contact, mentions légales).

---

## Commandes utiles

```bash
# Backend (depuis backend/)
npm run dev          # Strapi en mode dev (port 1337)
SEED=true npm run dev  # Avec données de démo

# Frontend (depuis frontend/)
npm run dev          # Astro dev server (port 4321)
npm run build        # Build production
npm run preview      # Prévisualiser le build local
```

**Ordre de démarrage** : toujours démarrer le backend (Strapi) avant le frontend.

---

## Conventions de code

- **Variables/fonctions** : camelCase
- **Composants/types** : PascalCase
- **Fichiers** : kebab-case
- **Commits** : Conventional Commits obligatoires (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`, `test:`)
- **Formatter** : Prettier (config à la racine, 2 espaces, single quotes)
- **TypeScript** : strict (Astro), CommonJS (Strapi)

---

## Hygiène du repo — Règles strictes

### Fichiers à ne JAMAIS commiter
- `*.env`, `.env.local`, `.env.production` — secrets réels
- Clés API, tokens, mots de passe (même en commentaire)
- Dumps de base de données (`*.dump`, `*.sql` avec données)
- `.DS_Store`, `Thumbs.db`
- `node_modules/`, `dist/`, `.tmp/`

### Variables d'environnement
- Toujours mettre à jour `.env.example` quand une nouvelle variable est ajoutée
- Documenter chaque variable dans `.env.example` avec un commentaire
- Ne jamais mettre de vraie valeur dans `.env.example`

### Workflow Git
```
main          ← branche de production (stable, déployée)
  └── dev     ← branche d'intégration (base de travail)
        ├── feature/nom-feature   ← nouvelles fonctionnalités
        └── fix/nom-bug           ← corrections de bugs
```
- Toujours créer une branche depuis `dev`
- PR (ou merge) vers `dev` pour intégration
- `dev` → `main` uniquement pour une release validée
- Commits atomiques et descriptifs (Conventional Commits)

### Avant chaque commit
```bash
git status          # Vérifier les fichiers stagés
git diff --cached   # Relire le diff complet
```
Ne jamais utiliser `git add .` sans avoir relu `git status` au préalable.

---

## Contenu manquant — À renseigner

Les informations suivantes sont nécessaires pour travailler sereinement sur ce projet.
Elles sont documentées en détail dans la page Notion privée du projet.

### Domaine & DNS
- [x] Domaine custom décidé *(nom confidentiel — voir Notion)*

### Hébergement
- [x] URL prod frontend (Vercel) : https://une-rose-un-espoir.vercel.app
- [x] Backend Strapi en prod sur VPS, sous-domaine `api.` (Render abandonné)
- [x] URL admin Strapi prod *(non publiée — voir Notion)*
- [ ] Domaine custom : DNS et certificats HTTPS à corriger
- [x] DB dev : Neon branche `dev` (connection string dans `backend/.env`)
- [x] DB prod : Neon branche `main` (connection string dans l'environnement du backend)
- [ ] Registrar choisi et domaine acheté : ?
- [ ] Date de renouvellement domaine : ?

### Association
- [ ] Membres impliqués dans le projet (noms, rôles) : ?
- [ ] Interlocuteur principal (décisions design/contenu) : ?
- [x] Outil de communication : **Teams** (décision en cours)
- [ ] Contraintes ou décisions sur le design/contenu : ?

### Développement
- [x] Accès GitHub : mainteneur principal (repo public)
- [x] Accès admin Strapi prod : restreint *(détail dans Notion)*
- [x] Environnements et chaîne de déploiement *(détail dans Notion)*
- [x] Workflow : développement sur branche `dev`, release via `main` (voir « Workflow Git » ci-dessus)

### Services tiers
- [ ] Analytics : à décider
- [ ] E-mail : compte Resend personnel et expéditeur sandbox pour l'instant ; à remplacer par un compte de l'association ou le SMTP OVH
- [ ] Email de l'asso pour recevoir les messages de contact : ?
- [x] Cloudinary : provider configuré dans `backend/config/plugins.ts`, uploads dans dossier `urue/`
- [x] `STRAPI_URL` configuré dans les env vars Vercel (sert les données du Strapi VPS)
