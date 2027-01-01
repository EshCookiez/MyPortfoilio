# Development log

Newest first. Each entry lists what was done, what was decided, what is blocked and what comes next. This file is safe to commit.

## 2027-01-01: Phase 7, final review

**Done**
- The finished site is reviewed, checked and measured once more, and built the way the host will do it: exactly the files that a commit would hold, in an empty folder, installed from the lock file.
- The new site went online on 1 January 2027. The old one is commit `abef89f`.
- The icons have a new address (`?v=2` in `src/root.tsx`), because browsers kept showing the old one in their tabs.
- A tap on "Menu" no longer waits for the scripts (`src/lib/early-press.ts`). While React takes over the page, it answers a press by waking that part of the page at once, and on a slow phone that takes a moment. The menu is the browser's own and doesn't need it.
- `package.json` asks for Node 24. The host would otherwise build with Node 26, and nothing was tested with that.
- `site-live.mjs` compares a real address with the build on this computer: pages, files, pictures and headers. It is for the minutes after the launch. The README says how to go live, and how to go back.

**Measured**
- Lighthouse 13.6.0, on a slowed phone: 100, 100 and 99 for speed on the home page, 100 on the four case studies, 97 on All work. On a computer all six get 100. Accessibility, best practices and SEO are 100 everywhere, and nothing jumps.
- The main picture of the home page is there after 1.4 s, on the case studies after 1.5 to 1.7 s. On All work it is 2.56 s (goal 2.5): its biggest text swings, and the browser counts it when it rests. It can be read after 1.1 to 1.2 s.
- First view on a phone: 346 KB (the limit is 350), of it JavaScript 218 KB. Read to the end: 814 KB.
- The first tap on "Menu" on a phone four times slower, before and now in turns, middle of five and slowest: 0.15 s after loading 144 and 336 ms, now 120 and 168. After 0.21 s 312 and 376, now 200 and 288. After 0.26 s 256 and 304, now 176 and 200. After the first second 56 and 80. Another program used the graphics card at the same time.
- Still slow: a tap on a link in the first half second takes about 0.4 s there, because React has to wake that part of the page first.

**Fixed**
- After a quick flick, the ribbon behind the portrait could go over the top and stand on its head.
- On iOS 15.0 to 15.3 every page was an error page, because two small functions came only with 15.4. A unit test keeps such functions out now, and `site-old.mjs` takes them away from the browser before it looks at the pages.
- Someone who pressed Send and opened another page at once never learned whether the message was sent, and could send it twice. The answer waits for them now, and stays until they type something new.
- With much larger text on a small phone, the laptop and the phone shrank to nothing. Their part of the page grows with the words now. The cookie stops at the height of the header.
- Browsers from before 2023 showed an object finished, closed it, and opened it again.
- When the browser takes the 3D away while an object is still being set up, its picture takes over. Before, the place stayed empty.
- The preview server stopped at addresses with letters from other alphabets.

**Checked**
- 2,028 single tests right, none wrong, in the engines of Chrome, Firefox and Safari. About twenty missed while several checks ran at once, and were right when repeated alone. Four checks looked a moment too early on a busy computer, and now wait for what they need. New: a quick flick (`site-turns.mjs`), leaving the page while a message is on its way (`site-form.mjs`), and a tap while React wakes up (`site-early.mjs`).
- 46 unit tests. 771 axe rules on 16 pages, none broken. 3,950 lines of text, none too pale. 3,777 lines and pictures stand where the design boards have them, and 556 looks of links, buttons and boxes are the same as there.
- 56 pages in a browser without anything that came after iOS 15.0: 13,662 things compared with the normal pages, none differs.
- The copy in the empty folder installs, passes its checks and builds all 7 pages. 448 comparisons with the build here, none wrong. As the build for the live site it runs too, now that no question is open.

**Answered by JV**
- The résumé is right, so the site says the same now: IT Developer Intern at Homes.ph (since March 2026) and at PicklePlay (February to September 2026), IT Mobile Developer Intern for Homes.ph mobile (since April 2026).
- The portrait stays. It is made from a real photo of JV.
- Only the newest résumé is in the site: `public/files/resume.pdf`.
- The case studies of Homes.ph are approved, with changes. One project is gone from All work, and with it the filter "Tools", because nothing else was in it. There are nine projects now.

**Left as it is**
- When someone turns "less motion" off while a page is open, the objects stay pictures until they scroll away and come back.
- A browser may remember for a while that a file was missing, if someone asks for it in the seconds while a new version goes online.

**Missing**
- The same as below: a real iPhone, Android phone and Mac, and a screen reader that speaks.
- Nothing has to be settled before the launch any more: the list in `src/content/open-questions.ts` is empty.

**Next**
- A test message through the form, and a look on a real phone.

## 2027-01-01: Phase 6, a page that glides, examples in the form, visit buttons, the cookie

**Done**
- A link to another part of the same page glides there: the menu, the logo, "View work", "Back to top". `src/lib/glide.ts` lets the router jump, puts the page back before anything is drawn, and moves it there itself, in about a second. The wheel, a finger, a key or another link takes over at once. What it passes stays closed until someone really comes to it (`src/lib/watch.ts`), and the menu marks the new place at the start. With less motion, with Back and Forward, and from another page it stays a jump.
- The message box shows an example that fits the choice under "I want" (`src/content/contact.ts`). It is a placeholder, so nobody has to delete it.
- Buttons to a live site or to public code: on the project's card, at the top of its page, and under "What's next" (`src/components/SeeIt.tsx`). Only where a visitor can really go: the site of Homes.ph, and the code of FitQuest. One line in `src/content/projects.ts` adds them to a project.
- The cookie is the logo, in place of "JV /". It is traced from the picture JV gave (`art/source/cookie.webp`), so it is sharp at every size. `art/cookie.svg` is the only copy: the header, the home screen of a phone, the lid of the 3D laptop and the back of the 3D phone all read it. Browser tabs get a bolder one, `art/icon.svg`.

**Measured**
- Lighthouse 13.6.0, on a slowed phone: 100 for speed on the home page and the four case studies, 97 on All work. On a computer all six get 100. Accessibility, best practices and SEO are 100 everywhere.
- The main picture is there after 1.5 s, on the case studies after 1.5 to 1.7 s. On All work it is 2.56 s (goal 2.5): its biggest text unfolds, and the browser counts it when it is open.
- First view on a phone: 346 KB (it was 340, the limit is 350). JavaScript 218 KB. Read to the end: 814 KB.
- The glide on a computer: 60 pictures a second, 0.8 to 1.2 s. On a phone screen 0.9 to 1.4 s with at most one late picture, and on a phone four times slower 52 to 54 of 75 pictures.
- Taps on the slowed phone were slower than yesterday, with other programs busy on the same computer: 136 ms right after loading (96), 264 ms while the scripts start (144), up to 120 ms after that (72). The same code without the two changes that run at the start had 304 ms at its worst moment, so they are not the cause. To be measured again on a quiet computer.

**Fixed**
- The page stood still for about 60 ms when it arrived at the first 3D object, because it waited for the graphics card. Chrome prepares a program in the background only if it is asked to beforehand.
- "Copy" beside the address came with the scripts, and on a phone everything below it moved down by a line. Its place is there from the start now.
- `laptop.blend` and `phone.blend` remembered a folder of the computer they were made on. `acts.py` takes that out when it saves.

**Checked**
- 2,037 single tests right, none wrong, in the engines of Chrome, Firefox and Safari. New is `site-glide.mjs`: where the page lands, what stops it, and what stays closed on the way. `site-form.mjs` also reads the seven examples, and `site-nav.mjs` the visit buttons and the logo.
- 45 unit tests, 11 of them for the glide.
- 771 axe rules on 16 pages, none broken. 3,911 lines of text, none too pale. 3,800 lines and pictures stand where the design boards have them, and 556 looks of links, buttons and boxes are the same as there.
- Three tests in Firefox missed while several checks ran at once, and were right when repeated alone. After the last small fix ("Copy"), the checks it can't affect were not repeated.

**Decided while building, waiting for approval**
- The visit buttons open in the same tab, so Back leads to the portfolio again.

**Missing**
- The same as below: a real iPhone, Android phone and Mac, and a screen reader that speaks.

**Next**
- Approval, then Phase 7 (final review and deployment).

## 2026-12-31: Phase 6, objects you can turn, a smaller contact part, confirmed texts

**Done**
- Every object in 3D can be turned: drag it with the mouse or a finger, use the arrow keys, or click it to send it around once. So can the ribbon behind the portrait, which swings back to its front. `src/lib/turntable.ts` keeps count, and the camera goes around the object. A finger that goes up or down still scrolls the page. "Drag to turn" stands beside the objects until someone has done it.
- All six objects are recorded again, so that they look right from every side and not only from the front. The laptop is a new model. New in `art/models/acts.py`: the light at the end is stored by itself, each part has its own eight patterns of light, thin things give no shade, the direction of a surface is worked out before it is cut into small faces, and a shadow ends 1.5 m from its object.
- The contact part fits in one window, from its title to its button: a short question, a form with white boxes, and one line with the address, a button that copies it, and the links. The message box starts empty. It used to hold the first words of a sentence.
- The new résumé, and the texts JV confirmed. Homes.ph mobile is about the app for finding a home, and says that it isn't released yet. PicklePlay no longer links to its code. The links to FitQuest and Blockchain Notes go to where the repositories are now.
- A picture of the website builder on the Homes.ph page. It is the real builder, filled with a made-up office (`art/shot-website-builder.webp`).
- Nothing on the pages waits for an answer any more, so the notes in brackets are gone, and the component `Note` with them. What has to be settled before the launch is in `src/content/open-questions.ts`.

**Measured**
- Lighthouse 13.6.0, home page on a phone, three runs: 100 for speed, main picture after 1.4 s, no layout shift. The other five pages get 98 to 100, and all six get 100 on a computer. Accessibility, best practices and SEO are 100 on all of them.
- First view on a phone: 340 KB (it was 321, the limit is 350). JavaScript 214 KB. The new light of the laptop is most of the difference. Read to the end: 807 KB.
- A tap right after loading: 96 ms. 0.15 s later: 144 ms. After the first second: up to 72 ms. Eight quick taps while React wakes up: the slowest 192 to 208 ms (limit 200).
- Dragging every object on a phone four times slower: 1,297 pictures, none late, no long tasks.
- The contact part at 1440 px: 748 px high (it was 1,247), and 465 px from the title to the end of the button (it was 997). On a phone 1,411 and 855 px (they were 1,985 and 1,510).

**Fixed**
- Turned to its side, the laptop had smudges on its keys, clouds in its shadow and a hard line at its corners. It was made to be seen from the front.
- An object got bigger and smaller while it turned. It turns around its own middle now, and stays the same size.
- The phone in 3D left a faint ghost of itself on its stand while it was in the air.
- In a narrow and very tall window the places of the laptop and the phone kept growing.
- The phone stood 5 cm inside its stand, which left a dark strip at its foot. The big gear almost touched its stand.
- In Safari, a drag that left the object selected the words beside it.
- "Copy" and the address, and "Drag to turn" and the name of the object, were one word for screen readers in Safari.

**Checked**
- 1,882 single tests right, none wrong, in the engines of Chrome, Firefox and Safari. New is `site-turns.mjs`: mouse, finger, arrow keys and a click on every object.
- 771 axe rules on 16 pages, none broken. 3,954 lines of text, none too pale. 3,884 lines and pictures stand where the design boards have them.
- 34 unit tests. They also read all six recordings, so that a broken one can't get into a build.
- Some checks waited a fixed time and failed when the computer was busy. Now they wait until React has taken over the page.

**Decided while building, waiting for approval**
- Turning doesn't stop by itself at the front, only the ribbon does.
- A project picture under "Selected work" is a link, so it can't be dragged.

**Missing**
- The same as in the entry below: a real iPhone, Android phone and Mac, and a screen reader that speaks.

**Next**
- Approval, then Phase 7 (final review and deployment).

## 2026-12-31: Phase 6, testing and polish

**Done**
- Looked at every page on ten screen sizes, from a small phone to a 2560px monitor.
- Tablets get the layout of a computer. It used to start at 860px, now at 736px. A phone held sideways gets it too, with a lower header, and no object is higher than its window.
- The laptop and the phone in 3D fill the window only up to 920px. On a tall monitor there was too much emptiness around them.
- Project pictures: no blue object is cut off any more, and below 1120px you see the whole picture. Three phones stand beside each other from 544px on.
- All work: an arrow shows which projects lead somewhere. A screen reader hears whether that is a case study or code on GitHub.
- The home page wakes up section by section (`Suspense`), so a tap waits only for the section it is in. `src/entry.server.tsx` makes React write every section in its place in the HTML.
- A Content-Security-Policy in `vercel.json`: the site loads things only from itself, and sends only to EmailJS. No Cross-Origin-Opener-Policy: it protects sites with a sign-in, and cost a slow phone up to 0.2 s at the start.
- `npm run preview` answers only on this computer. `npm run preview -- phone` also answers a phone in the same Wi-Fi.
- iPhones that stop at iOS 15 or 16 get the whole site. The build makes a second file with styles for browsers without container queries (`scripts/old-browsers.ts`), and `src/lib/old-menu.ts` opens the menu where popovers are unknown. No other browser loads them.
- The pictures that stand in for the 3D objects load only where there is no 3D. Until then they are far above the page, where browsers don't load them.
- The contact form keeps what someone typed while they look at another page. It sends without the EmailJS library: the one request is in `src/lib/contact.ts`.
- Took out two packages the site no longer needs: `isbot` and `@emailjs/browser`.

**Measured**
- Lighthouse 13.6.0, home page on a phone, five runs: speed 92 to 96 before, 99 to 100 now. Main picture after 2.9 s before, 1.4 s now. The other five pages get 98 to 100, and all six get 100 on a computer. Accessibility, best practices and SEO are 100 on all of them.
- With a connection that is really slowed, and a processor four times slower: main picture after 2.0 s before, 1.9 s now. No layout shift.
- A tap right after loading: 296 ms before, 112 ms now. 0.15 s later, while React wakes up: 208 ms, as before (limit 200). 0.3 s after loading: 104 ms. After the first second: up to 88 ms.
- First view on a phone: 359 KB before, 321 KB now. JavaScript 195 KB, against a limit of 120 KB. Read to the end: 856 KB before, 764 KB now.
- Scrolling: 585 pictures on the slowed phone, 4 of them late. No long tasks.

**Fixed**
- Safari before 16.4 showed the error page on every page: one regular expression looked back, and Safari didn't know that yet. A unit test now watches for it.
- Safari 15 got the layout of a big screen, squeezed onto a phone.
- The first tap woke up the whole page at once. Now it wakes up only the section it is in.
- In a very low window, as with a zoom of 400%, some things never opened.
- After a case study's "Tell me about it", the next jump within the page changed the choice in the form back to the first one.
- If the connection dropped at the moment of sending, every next try failed too: the mail code itself could not load any more.
- An object in 3D stayed empty after "less motion" was switched on and off, and after a quick look at it while it was still loading.
- The header let the page shine through until the scripts were there.
- The menu stayed open if someone chose a link before the scripts were there. The small script at the end of each page closes it now.
- The scripts started at `load`, which can be before the first paint. Now they wait until the browser says that it has painted, or half a second in a tab nobody sees.
- The bars of the speed chart had no length in browsers without `@property`.
- Missing files under `/assets/` could stay in a browser for a year. Now it is 30 days.
- The preview server gave out files from outside the site, if an address had `..\` in it. With `-- phone`, anyone in the same Wi-Fi could have asked. Now it serves only `dist/client`, and a test tries seven ways out. The real site was never affected. Until this morning the server also answered the whole Wi-Fi without being asked to.

**Checked**
- 45 checks on the finished build, in the engines of Chrome, Firefox and Safari: 1,483 single tests right, none wrong. They are in `docs/design-preview/pages`.
- Accessibility: 771 axe rules on 16 pages, none broken. 4,052 lines of text, none too pale. Keyboard, text at 200%, zoom at 400%, high contrast.
- An iPhone with iOS 15, simulated: 56 pages, 12,702 things compared, no page differs.
- Every inside link leads somewhere. All outside links answer, except LinkedIn, which refuses automatic visitors.
- 22 unit tests, types and lint are clean, `npm audit` finds nothing.

**Decided while building, waiting for approval**
- Tablets get the computer's layout from 736px on, and phones held sideways too.
- Below 1120px a project shows its whole picture, instead of a part of it.
- Phones that force a dark mode may do so. The site stays readable, and whoever switched it on wants it.

**Missing**
- Tests on a real iPhone, Android phone and Mac, and on a weak graphics card. `npm run preview -- phone` makes the first two easy.
- A screen reader that speaks. The text it gets was read in its order on three pages.
- Chrome DevTools MCP, which the brief names: it is not available here, and it would start the installed Chrome. Lighthouse 13.6.0 runs in Playwright's browser instead (`docs/design-preview/lighthouse`), put together from the npm cache of this PC.
- JavaScript in the first view stays over the limit. React and its router alone take about 113 KB.
- The answers in `src/content/open-questions.ts`. They block the launch.

**Next**
- Approval, then Phase 7 (final review and deployment).

## 2026-12-31: Phase 5, everything opens by itself

**Done**
- Every part of every page opens by itself as soon as you see it, and plays to its end. A move is never tied to the scroll, and the page never holds still for one.
- Six objects in 3D that open: a laptop, a folding phone, a block with pipes inside, two gears, an arch, and a box. `art/models/acts.py` makes them in Blender and records 49 moments of each, with light and shadow. A small player draws the moments in between, in WebGL 2 and without a library.
- The project pictures come in layers, so their screens stand up and the blue object drops in last.
- The laptop beside the contact form shows a drawing of what the visitor wants to build.
- `src/lib/opening.ts` keeps closed what you can't see yet, and starts it when you see it. Without scripts, 3D or motion everything is simply open.
- No blue light any more. The app is on the screen from the first moment, stone and shadows are gray, the words darken without turning blue, and the portrait has no blue edge. The contact laptop draws in blue on white.
- Rewrote the motion chapter of the design system, and added the rule: blue is the color of a thing, never a light.

**Measured**
- A phone on a slow connection, with its processor slowed: the main picture shows after 2.0 s, at the limit. The first view downloads about 341 KB, the whole home page about 860 KB. Nothing jumps.
- JavaScript in the first view is 194 KB, against a limit of 120 KB. 45 KB of it are the player and the recording of the first object, which load after the page.
- The six recordings are 22 to 45 KB each, and 210 KB together. The home page loads one when you come near it.
- Taps are answered within 0.2 s while things open. Opening a project takes 0.34 s, and a tap in the first half second after the page appears up to 0.6 s. That is on a simulated phone, 5 to 6 times slower than the computer.

**Fixed**
- Safari's engine had played most moves before anyone could see them. It gets `pause()` followed by `play()` wrong when a CSS animation is still waiting. What waits now has a very long delay instead.
- A quick tap could miss a choice in the form or the button of the squat counter, because it was still swinging. The choices now stand up one by one, and the counter swings less far.
- On a slow connection the scripts come after about two seconds, when every short move was already over, unseen. On the way down 1 move played instead of 120. Now everything nobody has seen goes back to its beginning.
- The same script kept a slow phone busy for a quarter of a second after loading. It read and changed the page in turns. Now it reads first, and then changes.
- A page in a background tab had played everything before you came to it. Now it waits.
- On a slow computer the objects in 3D turned into slow motion. Now they keep their time.
- When the browser takes its 3D away, the picture of the object comes back.
- Folded phones had a dashed line around them, and open ones a line across the middle.
- Firefox broke one title at another word while motion was on.

**Checked**
- In Chromium, Firefox and Safari's engine: that everything plays when you see it, once, in time and from its beginning; that no press gets lost while things move; that nothing glows; and that each page ends exactly as the one without motion.
- Without 3D, scripts, motion or data, on a slow line, on paper, in a background tab, and with the keyboard.
- The approved design (49 combinations of page and width) and all checks of Phase 4 again.
- The checks no longer start the installed Chrome. They use Playwright's own browser.

**Decided by JV**
- More emotion: things that open, like a laptop and a phone.
- A move plays by itself once you see it, not by scrolling.
- No blue shade in the animations, and the app at once when a laptop opens.

**Decided while building, waiting for approval**
- An object in 3D opens again each time you come back to it. Words and pictures open once.
- The blue edge light on the portrait is gone, because it was the same kind of blue shade.
- Still no 3D or animation library.

**Missing**
- Tests on real phones, in real Safari, and on a weak graphics card. They come in Phase 6.
- The first tap while a page wakes up. React does all of its start in one go then. Suspense around the sections could split it.
- The answers in `src/content/open-questions.ts`. They block the launch, not the next phase.

**Next**
- Approval, then Phase 6 (testing and polish).

## 2026-12-30: Phase 5, 3D and motion

**Done**
- Added the last four of the nine moves: Pull (two buttons lean toward the mouse), Open (a project's picture grows into its case study), Fit (the blue part slides into its stone) and Depth (portrait and ribbon follow the mouse).
- Modelled the ribbon as a script for Blender, `art/models/ribbon.py`. It writes the light on the ribbon into `ribbon-data.ts`, renders the still picture, and saves a model to edit by hand.
- Wrote the drawing code for the live ribbon in WebGL, without a library. It is 12 KB, and loads when a mouse first moves over the hero. Without 3D the picture stays.
- Split the five stone objects into a stone and a blue part.
- Updated the motion, hero and project guides of the design system.

**Measured** (a phone on a slow connection, as before)
- The main picture shows after 1.8 s. The first view downloads 298 KB, the whole home page 399 KB.
- JavaScript is 140 KB, 2 KB more than in Phase 4, and still over the limit of 120 KB.
- The hero draws every frame of a 165 Hz screen, also with the processor slowed six times.

**Fixed**
- Firefox scrolled the page along with leaning and drifting elements (`overflow-anchor`).
- WebKit crashed when React edited the footer link during a page transition. The link is now replaced instead of edited.
- The shader held up the page while it was being prepared. It now gets ready in the background.
- The focus waited for the end of the page transition. It now moves with the page.
- `rebuild.mjs` of the design system failed since Phase 4, because a new check had overwritten `states.mjs`. The check is now `site-states.mjs`.

**Checked**
- Every move and every fallback in Chrome, Firefox and Safari's engine, and all checks of Phase 4 again.
- The approved design: 49 combinations of page and width, and 556 looks of controls. The known 1 px on the 404 page is the only difference.

**Decided by JV**
- The working site of Phase 4 is approved, with its three decisions.

**Decided while building, waiting for approval**
- The ribbon also turns, by up to 8 degrees. The approved design only let it slide.
- No React Three Fiber: about 208 KB for one object.
- Open is off in Safari, and in every browser on an iPhone, until it has been tried on a real device (`Grows.tsx`).

**Missing**
- Tests on real phones, in real Safari, and on a weak graphics card. They come in Phase 6.
- Blender's MCP server could not start Blender: it needs `BLENDER_PATH`. The command line did the job.
- The answers in `src/content/open-questions.ts`. They block the launch, not the next phase.

**Next**
- Approval, then Phase 6 (testing and polish).

## 2026-12-30: Phase 4, functional website

**Done**
- Built the whole new site on the branch `redesign`: the home page, four case studies, All work with a filter, a 404 page and an error page. The hero is JV's portrait.
- Moved from one JavaScript page to TypeScript and React Router, which writes every page as a finished HTML file with its own title, description and share picture.
- Put all words in `src/content`, apart from the components. Pictures come from masters in `art` through one command, as AVIF with WebP for older browsers.
- Working parts: phone menu, contact form that starts from what the visitor wants, project filter, before-and-after chart, squat counter, and Under Pressure playing inside the page.
- Words, links, menu and filter work without scripts. The form then opens the visitor's own mail program.
- The build checks every link and picture, prints what is still open, and stops when it builds the live site while something is.
- Updated 12 build tools with known security holes. None of them reached visitors.
- Wrote 18 unit tests and a new README.

**Measured** (a phone on a slow connection, the same method as in Phase 1)
- The main picture shows after 1.7 s, against 2.5 to 2.8 s on the live site. The first view downloads under 290 KB, against 786 KB.
- JavaScript is 138 KB, over the limit of 120 KB. It starts after the pictures, so nothing waits for it.
- The slowest answer to a tap is 104 ms. Nothing jumps while a page loads.

**Checked**
- Against the approved design: 49 combinations of page and width, and 556 looks of controls. One difference is left: 1 px of height on the 404 page at 320 px.
- Navigation, form and early taps in Chrome, Firefox and Safari's engine. No real email was sent.
- Accessibility rules, contrast, keyboard, text at 200%, Windows high contrast, reduced motion, and every page without scripts.

**Decided by JV**
- The look of Phase 3 is approved, with the portrait as the hero.

**Decided while building, waiting for approval**
- The game takes the full width while it plays, to give it more room. The design kept it in the place of its picture.
- Scripts wait until the pictures in view are there.
- Three short new texts: beside the game's Stop button, on the error page, and the description of one picture.

**Missing**
- Phone screenshots at least 744 px wide. The present ones are 372 px.
- Tests on real phones and with a screen reader. They come in Phase 6.
- The answers in `src/content/open-questions.ts`. They block the launch, not the next phase.
- The team's OK to host Under Pressure. Its copy stays out of git until then.

**Next**
- Approval, then Phase 5 (3D and motion). The branch stays on this PC until Homes.ph agrees to the case studies. Approved the same day.

## 2026-12-30: Phase 3, visual design system

**Done**
- Chose one idea for the whole site: a blue part fits into something gray. Blue marks what JV made and the visitor's next step, and nothing else.
- Turned the preview into a design system: colors in two themes, type, spacing, layout, motion, and 25 parts with their states and guides. It is in `docs/design-system`. Open `index.html` there, or the private online copy.
- Rebuilt every page of the preview from that system, so one value changes everywhere. By the same measurement, 20 colors became 13 and 39 distances became 20.
- Drew both hero options on a computer and a phone: JV's portrait, and a new stone sculpture modelled in Blender.
- Drew wireframes of the home page and a case study, and gave each case study a wide picture that shows its screens whole.
- Set nine short moves, each with a purpose, a time and a still version for people who ask for less motion.
- Wrote one command that rebuilds everything and one that runs every check (`rebuild.mjs` and `check.mjs`).
- Checked every control, every page from 320 to 1920 px, the contrast of every line of text, the keyboard, text at 200% and Windows high contrast. All pass, in Chrome.
- No application code changed.

**Decided by JV**
- The content of Phase 2 is approved.

**Proposed, waiting for approval**
- The look as a whole, and the hero: the portrait is recommended, the sculpture is ready.
- Page color `#F1F0FA` and blue `#1226FF`, both from JV's own picture, in place of the brief's first values.
- Inter Tight and IBM Plex Mono: 58 KB together, where today's fonts are 102 KB. IBM Plex Mono replaces JetBrains Mono from the first preview.
- No GSAP and no Lenis. The browser and small scripts can do every move.
- A new browser icon: the white slash of the logo on a blue square.

**Missing**
- Penpot wasn't available. It needs a free account and an open Penpot tab, so a private canvas and the design system did its job.
- Confirmation that the portrait is an unedited photograph. It decides the hero.
- Tests in Safari, Firefox and on real phones. They come with the working site.
- The open questions of Phase 2. They block the launch, not the next phase.

**Next**
- Approval of the look and the hero, then Phase 4 (the working site, without heavy effects) on a separate branch. Approved the same day, with the portrait.

## 2026-12-30: Phase 2, content and information architecture

**Done**
- Wrote the content plan: site map, visitor paths, project order, one case-study template, contact paths, the copy for every page, search descriptions and picture descriptions. It is in `docs/phase-2-content.md`, which stays out of git while parts of it wait for permission.
- Put the new copy into the design preview. A script confirmed that the pages and the document say the same thing.
- Checked every claim again against code, commit history, reports and pull request 72. Corrected the numbers that were off and removed two claims.
- Fixed three tablet faults that the new copy exposed: an empty box, text behind a picture, and a table cut off at the side.
- Tested the pages from 320 to 1920 px: nothing hidden, no overflow, every control works, every link opens.
- Worked JV's answers into the document and the preview.
- No application code changed.

**Decided by JV**
- Open to freelance, remote and project work, in place of "Open to new roles". The site offers to build things for people.
- About says how JV uses AI tools: "I use AI tools to move faster, Claude among them. I still read, test and answer for everything I ship."
- PicklePlay is listed as a job.

**Proposed, waiting for approval**
- Four case studies, four smaller projects on the All work page, two games in the Lab.
- A "To hire you" choice in the contact form, and a contact button at the end of every case study.
- A third hero line that says what JV makes and where JV works.
- Four short lines of tools in place of 35 skills.

**Missing**
- Eight answers from JV, listed at the top of the document with a fallback for each. Six are needed before launch.
- Six gaps marked in the preview: two facts, two next steps, two sets of screenshots.
- Three more lines on the live site need a correction, on top of the six in the audit.

**Next**
- Approval of the content, then Phase 3 (visual design system). Approved the same day.

## 2026-12-30: New site map and design preview

**Done**
- Changed the site map to JV's order: "What I can build" is section 2, "Selected work" is section 3, and Contact says what JV can build for people.
- Made a design preview on a private canvas: home on desktop and phone, four case studies, all work, and the 404 page.
- Working parts in the preview: contact picker, project filters, before-and-after chart, squat counter, phone menu.
- Modelled 13 original 3D scenes in Blender. The sources are in `docs/design-preview`, which stays out of git for now.
- Checked the home page from 390 to 1920 px and the other pages from 390 to 1440 px: nothing overflows, every control works, no errors.
- Checked project claims against the code, reports and pull request 72 again. Corrected two that said too much.
- No application code changed.

**Decided by JV**
- The section order, the Contact message, and the picture that sets the look.

**Proposed, waiting for approval**
- Inter Tight for text and JetBrains Mono for labels, in place of Manrope and IBM Plex Mono.
- "Blue is the part I add": gray stone objects with one blue piece.
- JV's own portrait in the hero, in place of a 3D object.

**Missing**
- Results or release status for three case studies, and next steps for two.
- Screenshots of the website builder and the agent app.
- Permission to show company work.

**Next**
- JV's notes on the preview, then Phase 2 (content and information architecture).

## 2026-12-30: Phase 1, repository audit

**Done**
- Read every source file, asset and config file at `abef89f`.
- Recorded a baseline on the live site: main image at 2.8 s on a slow phone and 0.5 s on desktop, no layout shift, 786 KB on first view (phone), no automated accessibility violations.
- Checked layout at eight widths, keyboard use, and project claims against commit history and line authorship. Six project cards need a correction.
- Studied the three visual references and tested which MCP servers respond.
- No application code changed.

**Decided**
- Nothing yet. The recommendations are waiting for approval.

**Blocked**
- Blender MCP: the add-on is installed, but Blender has to be open.
- Penpot MCP: needs a free Penpot account.

**Next**
- Approval of the audit, then Phase 2 (content and information architecture).
