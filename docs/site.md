# The BackCaps site and /zohaib

Pushing to `develop` deploys to production (`.github/workflows/deploy.yml`). Work on a branch.

## Run it

```bash
composer install && npm install
cp .env.example .env && php artisan key:generate
touch database/database.sqlite && php artisan migrate && php artisan db:seed --class=TimeSlotSeeder
npm run build && php artisan serve
```

The company pages are at `/`. The portfolio is at `/zohaib/`, already built into `public/zohaib`.

## Routes

| Address | Source |
| --- | --- |
| `/` | `resources/views/home.blade.php` |
| `/services/agentic-ai` | `resources/views/services/agentic-ai.blade.php` |
| `/work/{hezzni, backcaps-logistics, delicacia-sphere}` | `resources/views/work/` |
| `/sitemap.xml`, 404 | `resources/views/sitemap.blade.php`, `resources/views/errors/404.blade.php` |
| `POST /inquiry` | `LeadController`, same fields and values as before |
| `/team/zohaib-ahmed` | 301 to `/zohaib/` |
| `/team/muhammad-hassaan`, `/team/ibnay-hussain`, `/admin/*` | unchanged |
| `/zohaib/`, `/zohaib/work/{slug}/` | `portfolio/` (Astro), built to `public/zohaib` |

Section links that already existed still work: `#work`, `#services`, `#own`, `#team`, `#contact`, and `#projects`, `#about`, `#contact` on the portfolio.

## Change something

- **Work, services, team, form options:** `config/studio.php`. The server stores the form values as text, so the dashboard shows whatever is listed there.
- **Styles:** `resources/css/tokens.css` is shared by both sites, `studio.css` is the company site. `site.css`, `site.js` and `motion.js` now only serve Ibnay's portfolio.
- **Portfolio:** edit `portfolio/src`, then `cd portfolio && npm install && npm run build` and commit `public/zohaib`. CI does not build it.

## The office

`resources/js/office/` holds the scene. `walk.js` connects words, buttons and pictures; `office.js` is loaded only when the 3D starts. It starts by itself on wide screens with a mouse, on request on phones, and never with reduced motion. In every other case the stills do the same job.

The stills are rendered from that scene. After changing it, run both of these, which need `playwright-core`, `sharp`, `meshoptimizer` and `@gltf-transform/{core,extensions,functions}` installed and Google Chrome:

```bash
node scripts/office/render-stills.mjs
```

```bash
node scripts/office/build-models.mjs <folder with the source GLBs>   # only when a model changes
```

## Server notes

- Root and `public/.htaccess` keep `/zohaib/` as the one address and refuse retired files. Deploys never delete files on the server, so remove `public/zohaib/Web.zip`, `public/zohaib/src/`, `script.js` and `style.css` there by hand.
- The rules were tested on Apache 2.4. If the host runs LiteSpeed, check `/zohaib`, `/public/zohaib/` and `/loaders/` straight after deploying.
- No migrations and no new environment variables.

## Roll back

Revert the merge commit on `develop` and push. The database is untouched, so nothing else needs undoing.
