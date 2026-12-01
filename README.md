# Watchdog Media: Website

Marketing site for Watchdog Media (Pty) Ltd, a Durban-based film production
support and creative company, with a built-in content management system so
the team can edit the site themselves. Built around a **cinematic editorial
dark** design system.

- **Framework:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript
- **CMS:** [Payload 3](https://payloadcms.com) running inside the same Next.js app, at `/admin`
- **Database:** Neon Postgres (Frankfurt), one branch per environment
- **Media:** Vercel Blob (production uploads) · local `./media` folder in development
- **Styling:** Tailwind CSS v4 (`@theme`) + custom design tokens
- **Type:** Fraunces (display) · Myriad Pro (body, local) · DM Mono (labels)
- **Motion:** Framer Motion (deliberate, reduced-motion aware)
- **Secrets/deploy:** Doppler · Vercel (`fra1`, next to the database)
- **Analytics:** Vercel Web Analytics · self-hosted Umami (production only)

See [`BRAND.md`](./BRAND.md) for the design system and
[`OVERHAUL.md`](./OVERHAUL.md) for the redesign rationale and scope.

## Editing content

Sign in at **`/admin`** (for example `https://watchdogmedia.co.za/admin`).

| In the admin | What it controls |
| --- | --- |
| Work › Productions | Selected work: home page, Work page, footer links |
| Work › Films | The founder's films on the People page (link out to Vimeo) |
| Company › Services | Services page, home page preview, footer links |
| Company › Key crew, Awards, Press, Founder | People and Awards & Press pages |
| Inbox › Enquiries | Every contact-form message, with a status and private notes |
| Library › Images | All uploaded images |
| Settings › Site settings | Contact details, social links, headline figures, values, formats |
| Settings › Admins | Who can sign in |

Lists can be drag-reordered, and the site follows that order. Saving a change
refreshes the affected pages within seconds. There is no rebuild to wait for.

What stays in code is structural: page layouts and copy blocks, navigation,
and the fixed brand facts in `src/lib/site.ts` (name, legal name, canonical URL).

## Getting started

Secrets live in Doppler (project `watchdog-media-website`, configs `dev`, `stg`,
`prd`). Run everything through Doppler so the database URL and secrets are
injected:

```bash
doppler run --project watchdog-media-website --config dev -- npm run dev
```

`npm run dev` applies any pending migrations to your database branch, then
starts Next.js on http://localhost:3000. The `dev` config points at the `dev`
Neon branch, so local work never touches staging or production data.

```bash
npm run build          # production build (needs a database; run through Doppler)
npm run ci             # migrate, then build: what Vercel and CI run
npm run lint
npm run typecheck
npm run generate       # regenerate src/payload-types.ts and the admin import map
```

## Changing the content model

Collections live in `src/cms/collections`, globals in `src/cms/globals`, and
the Payload config in `src/payload.config.ts`. Schema changes always go
through migrations (auto-push is off):

1. Edit the collection or global.
2. `doppler run ... -- npm run migrate:create <name>` generates the SQL in `src/migrations`.
3. `doppler run ... -- npm run generate` refreshes the types and import map.
4. Commit all three. Each deploy runs pending migrations before it builds.

CI fails if `payload-types.ts` or the import map are out of date.

`src/migrations/*_seed_content.ts` is a one-time seed: it moved the original
hard-coded content and images into the CMS and created the first three
admins, whose passwords are in Doppler (`PAYLOAD_ADMIN_PASSWORD_*`). Payload
records each migration once per database, so it never runs again or
overwrites edits.

## Project structure

```
src/
  app/
    (public)/              # the website: home, about, services, productions,
                           # people, awards, contact, legal pages, 404
    (payload)/             # Payload admin (/admin) and REST API (/api/*)
    api/contact/route.ts   # contact form: validates, then stores an Enquiry
    components/            # home-page section components
  cms/
    collections/ globals/  # the content model
    seed/data.ts           # original content, read only by the seed migration
    revalidate.ts          # refreshes the static pages after an edit
  components/              # Navbar, Footer, FounderFeature, FilmsSection, ui/
  lib/
    content.ts             # getContent(): every page's data, from the CMS
    site.ts                # fixed brand facts, navigation
  migrations/              # schema + seed migrations
  payload.config.ts
scripts/sync-vercel-env.mjs  # copies Doppler secrets to Vercel
```

## Contact form & email

The form posts to `/api/contact`, which validates the message (plus a
honeypot for bots) and saves it as an **Enquiry** in the CMS. Saving is what
makes a lead safe: it shows up under Inbox › Enquiries immediately.

If SMTP is configured (`MAIL_*`, see [`.env.example`](./.env.example)), the
studio also gets a branded notification and the sender gets a receipt. A
failed email never loses the enquiry; its "Email notification sent" box just
stays unticked. The domain's mail is on Zoho, so the intended setup is a Zoho
app-specific password for a `@watchdogmedia.co.za` mailbox. Email also powers
the admin's "forgot password" link.

## Deployment

Vercel deploys from GitHub (project `watchdogmedia`, region `fra1`). The build
command is `npm run ci`, so every deploy migrates its own database first:

| Branch | Vercel environment | Doppler config | Neon branch |
| --- | --- | --- | --- |
| `master` | Production (watchdogmedia.co.za) | `prd` | `main` |
| `staging`, pull requests | Preview | `stg` | `staging` |
| local | n/a | `dev` | `dev` |

Doppler is the source of truth for secrets. After changing one there, copy it
to Vercel:

```bash
node scripts/sync-vercel-env.mjs              # database, Payload, Umami
node scripts/sync-vercel-env.mjs --with-mail  # also SMTP, once it is tested
```

`BLOB_READ_WRITE_TOKEN` is managed by Vercel (store `watchdog-media-cms`).
`master` is branch-protected: changes land through pull requests, and CI
(lint, typecheck, audit, migrations against a throwaway Postgres, build)
must pass.
