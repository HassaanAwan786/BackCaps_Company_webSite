# The BackCAPS site and /zohaib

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
| `/work/delicacia-sphere` | `resources/views/work/` |
| `/work/hezzni`, `/work/backcaps-logistics` | 301 to the same project in `/zohaib/` |
| `/team/waqar-ahmed` | `resources/views/team/waqar-ahmed.blade.php`, with the Revstamp film |
| `/sitemap.xml`, 404 | `resources/views/sitemap.blade.php`, `resources/views/errors/404.blade.php` |
| `POST /inquiry` | `LeadController`, same fields and values as before |
| `/team/zohaib-ahmed` | 301 to `/zohaib/` |
| `/team/muhammad-hassaan`, `/team/ibnay-hussain`, `/admin/*` | unchanged |
| `/zohaib/`, `/zohaib/work/{slug}/` | `portfolio/` (Astro), built to `public/zohaib` |

Section links that already existed still work: `#work`, `#services`, `#own`, `#team`, `#contact`, and `#projects`, `#about`, `#contact` on the portfolio.

## Change something

- **Work, services, team, form options:** `config/studio.php`. The server stores the form values as text, so the dashboard shows whatever is listed there.
- **Styles:** `resources/css/tokens.css` is shared by both sites, `films.css` styles the project films and the shelf on both; `studio.css`, `frame.css` and `journey.css` are the company site. Day and evening are two sets of the same tokens. `site.css`, `site.js` and `motion.js` now only serve Ibnay's portfolio.
- **Portfolio:** edit `portfolio/src`, then `cd portfolio && npm install && npm run build` and commit `public/zohaib`. CI does not build it.

## The headquarters

`resources/js/hq/` is the 3D office behind the homepage, the agentic AI page and part of the portfolio.

| File | What it does |
| --- | --- |
| `plan.js` | The building and everything fixed in it, in metres |
| `surfaces.js`, `screens.js`, `city.js` | Materials, monitors, and the view with traffic, rain and dust |
| `courier.js` | The delivery robot and its folder |
| `lens.js` | Depth of field, bloom, tone and grain |
| `headquarters.js` | The engine: light, reflections, camera, quality, clean-up |
| `views.js` | Every camera position. Change the journey here |

`world.js` ties it to scrolling, `simulator.js` holds the AI tasks and their words, `launches.js` the product films, `adapt.js` the light or dark ink of the bar, the logo and the words over the office, `explorer.js` the services drawing.

**Slow computers.** `power.js` measures how fast a computer can draw and picks a level: 2 draws everything, 1 draws plainly, 0 shows a picture for every stop and every part of a film (`view-*.webp`, `scene-*-2.webp` and so on). The office and the films measure their own first frames too, before anyone sees them, and step down later if frames stay slow. One slow result is remembered for an hour, a repeated one for five days. Add `?power=0`, `1` or `2` to an address to see a level.

**Pace.** `--steps` and `--pace` on a project decide how much scrolling its film takes. `film()` in `launches.js` also limits how fast a film can run.

**Whose project is where.** The homepage plays the company's products (Loaders, Delicacia, KariGhar, AgentCAPS). Projects by one person play in that person's portfolio: `portfolio/src/data/films.ts` for Zohaib, the team page for Waqar. The shelf on the homepage (`projects` in `config/studio.php`, `shelf.js`) links to all of them. Hassaan's and Waqar's other projects are in `resources/data/showcase.json`, which both of their pages read.

**Things that move on by themselves.** `shelf.js` plays each project for 15 seconds, `explorer.js` each service for 5, and `simulator.js` starts the next job when one is done. All pause off screen, wait longer after a click, have a pause button and stay still with reduced motion.

**Project films.** `resources/js/show/` holds one scene per project (listed in `index.js`; the words inside the small stage are in `captions.js`), built from code in `kit.js` and `town.js`, so there are no model files to download. `stage.js` is the one renderer they share; it prepares a scene when its project is about a screen and a half away and stops when it is off screen. The AgentCAPS scene is an illustration: never add the app's interface to it. After changing a scene, renew its still pictures (`scene-*` for the films, `shelf-*` for the small stage):

```bash
node scripts/hq/render-scenes.mjs loaders
```

**Loading.** `hq/files.js` asks for the office's files as soon as the page's script runs and paints the wood, stone and cloth in workers (`hq/paint.js`). Building happens in short slices. When `light.bin`, `light.json`, `floor.webp` or a still picture changes, raise `VERSION` there and the `?v=` in the views, because browsers keep these files for a year.

**Light is baked.** `public/assets/hq/light.bin` stores path-traced light for every point of `plan.js`. After any change to the plan's geometry, bake again (about eight minutes) or the scene refuses to start and the still picture stays:

```bash
node scripts/hq/bake.mjs 700
```

```bash
node scripts/hq/render-stills.mjs
```

Both need `three-mesh-bvh`, `playwright-core`, `sharp` and Google Chrome. The furniture is drawn in `resources/js/hq/furniture.js`; its shade is baked per point too, so bake again after changing it.

The live scene starts after the page has loaded. It is skipped with reduced motion, data saving, little memory or no WebGL 2; a still takes its place and the simulation works by hand. It stops drawing whenever a section covers it, and lowers its resolution on slower computers.

## Server notes

- Root and `public/.htaccess` keep `/zohaib/` as the one address and refuse retired files. Deploys never delete files on the server, so remove `public/zohaib/Web.zip`, `public/zohaib/src/`, `script.js` and `style.css` there by hand.
- The rules were tested on Apache 2.4. If the host runs LiteSpeed, check `/zohaib`, `/public/zohaib/` and `/loaders/` straight after deploying.
- No migrations and no new environment variables.

## Roll back

Revert the merge commit on `develop` and push. The database is untouched, so nothing else needs undoing.
