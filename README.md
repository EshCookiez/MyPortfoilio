# JV Bayona · Portfolio

My portfolio site: [bayonaportfolio.vercel.app](https://bayonaportfolio.vercel.app). Built with React, React Router and TypeScript, hosted on Vercel.

Every page is built ahead of time as a finished HTML file. The words, links, menu and project filter work before any script has loaded.

Everything on the page opens by itself as soon as you see it: a laptop, a folding phone, an arch, titles, lists, pictures. The moves are plain CSS, and a small script starts each one when it comes into view. The six objects in 3D are recordings made in Blender, with their light worked out ahead of time, and a small player draws them with plain WebGL. No animation library and no 3D library.

You can turn the objects and the ribbon in the hero: drag them with the mouse or a finger, or use the arrow keys.

A recording loads when you come near it. Without WebGL, with data saver on, or with reduced motion, you get a picture of the open object instead, and with reduced motion everything else is open from the start.

## Run it

You need Node 24. Vercel uses the same version, because `package.json` asks for it.

```bash
npm install
npm run dev
```

Open http://localhost:5173.

| Command | What it does |
|---|---|
| `npm run build` | Builds the site into `dist/client`, and checks that every link and picture leads somewhere |
| `npm run preview` | Serves that build at http://localhost:4173, the way Vercel does. With `npm run preview -- phone` a phone in the same Wi-Fi can open it too, at the address it prints |
| `npm run check` | Types, linter and unit tests |
| `npm run pictures` | Makes the web pictures from the masters in `art/` |
| `npm run game -- <folder>` | Copies the game Under Pressure into `public/play/`. Without the copy, the Lab shows no Play button |

## Change something

| What | Where |
|---|---|
| Words and links | `src/content/`: `home.ts`, one file per case study, `projects.ts` for the project lists, `contact.ts` for the form, `site.ts` for the header and footer |
| Page titles, and what search engines show | `src/content/pages.ts` |
| Colors, type sizes, distances | `src/styles/tokens.css` |
| A picture | Replace its master in `art/` and run `npm run pictures`. A wrong picture name is a type error |
| How things move | `src/styles/motion.css` for what each thing does and how long it takes. `src/lib/opening.ts` for when it starts. `src/components/acts/acts.ts` for how long each 3D object takes. `src/lib/turntable.ts` for turning an object by hand. `src/lib/pull.ts` and `src/components/home/depth.ts` for what follows the mouse. The rules are in `docs/design-system/3-motion.md` |
| A 3D object, or how it opens | `art/models/acts.py`, with [Blender](https://www.blender.org) 5.2. Its first lines list the commands: one records the object for the site, one renders its picture. What is on the screens is in `src/components/acts/acts.ts` |
| The ribbon in 3D | `art/models/ribbon.py`, with Blender as well. `ribbon.blend`, next to it, is the same model to open by hand |
| The logo | `art/cookie.svg`, and `art/icon.svg` for a browser tab, where it is tiny. Then `npm run pictures`. It is also printed on the laptop and the phone in 3D, so record those two again |
| The picture for shared links | Case studies: `art/share-*.webp`. All other pages: `art/share-home.png` |
| Résumé | `public/files/resume.pdf` |

The files in `src/components/` only lay out what is in `src/content/`. The design system, with every part and its states, is in `docs/design-system/index.html`. What was done and decided along the way is in `docs/DEVLOG.md`.

## Before it goes live

`src/content/open-questions.ts` lists what still needs an answer. Every build prints that list, and the build of the live site stops until it is empty.

## Going live, and back

Every push to `main` starts a build on Vercel. When it succeeds, it is the live site. `vercel.json` has the build command, the folder and the headers, so nothing has to be set in the dashboard.

To go back, press **Instant Rollback** in Vercel, on the project's page. After that, new pushes no longer change the live site, until you choose a deployment under **Manage** in the same place.

## Browsers

Chrome, Edge, Firefox and Safari. iPhones that stop at iOS 15, and other browsers that don't know container queries, load a second file with styles. The build makes it from the normal ones: see `scripts/old-browsers.ts`. And `src/lib/old-menu.ts` opens the menu on phones that don't know popovers, up to iOS 16.

## Contact form

The form sends through [EmailJS](https://www.emailjs.com), without its library: the one request is in `src/lib/contact.ts`. The public key, service and template are in `src/content/contact.ts`. The inbox and the look of the email are set in the EmailJS dashboard, where the template can use `{{kind}}`, `{{from_name}}`, `{{from_email}}` and `{{message}}`.

## Fonts

Inter Tight, IBM Plex Mono and, in the game, Orbitron. All three are under the SIL Open Font License, and the license text is next to each font.
