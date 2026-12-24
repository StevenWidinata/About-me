# Steven Widinata — About Me

> Curious Mind, Endless Possibilities

My personal website. It covers who I am, my journey from school to BINUS University, my projects and achievements, and what I want to explore next.

Built from scratch with plain HTML, CSS and JavaScript. There is no build step. The only library is [three.js](https://threejs.org/) (r128 from cdnjs) for the 3D space.

## What's on the page

- **3D intro (about 4.5 s):** a comet sweeps across a solar system (the sun and all 8 planets, painted in code) and leaves a trail of stars that gathers into my name. Then the system is yours to explore:
  - **On a computer:** scroll to fly forward and back, drag to look around, use WASD or the arrow keys to move, or click a planet, the sun or my name to glide there (the camera follows a planet along its orbit). Planet names show when you hover or fly close. A faint dotted globe marks the edge of the space, and **Back to my name** returns you to the start.
  - **On a phone:** drag to orbit the scene.
  - Hover the name to ripple its stars. **Start my journey** scatters the name into stardust and dives into the sun from wherever you are.
  - It plays once per browser session. Links to a section (like `/#projects`) skip it, and so does the reduced-motion setting. **Replay intro** is in the footer.
- **Space background:** the same solar system stays behind the whole site, seen from far away, dimmed and slowly turning, with a comet every 4–8 seconds.
- **Journey:** the timeline fills in and its stars light up as you scroll. On screens 1200 px and wider, the same chapters form a constellation beside it that climbs to the top right: each thread draws in when its star lights, the chapter you are reading gets its name beside its star, the last thread is dashed (not finished yet), and clicking a star scrolls to its card. It is built from the timeline items, so a new chapter shows up there by itself. A **competition badges** card hangs four lanyard badges from two rails, each dressed as its contest (STACK 2026's night sea for Mercusoar, DSCO's data navy, Rumpun Day's review receipt, GBECC's navy-and-gold case folder). Each hangs on its own printed strap and clip, sits in a plastic sleeve whose shine slides as it swings, and casts a shadow on the wall that swings with it. Each also carries one drawn detail: a lighthouse on the STACK badge whose beam sweeps to the oldest Flare, a torn-edge receipt with a barcode for Rumpun Day, a paper clip on GBECC (the back's stamp shows faintly through the front), and Finalist ribbon tails behind DSCO. They drop in on their straps once; drag one to swing it, flick it hard and it loops right over the top and knocks its neighbours, and click or tap to turn it over. The backs hold small toys: a 40-seat lab map where you send Flares and help the oldest first for STACK, a week slider for DSCO's early-warning idea, a review box that guesses negative / neutral / positive for Rumpun Day, and a SEMIFINAL rubber stamp for GBECC. The swing is a small pendulum in `js/main.js` (`K`, `damp`) that only runs while something moves.
- **Project hall:** the projects stand on a curved wall, like a round room. Drag or swipe it, use the arrows or the arrow keys to turn it; clicking a side door turns it to you and opens it. Every door is dressed as the project behind it (synthwave for Mewing Academy, graph paper and stripes for ZeroSignal, an arcade cabinet for Glitch Type, a doodled sketchbook for Sketchy, the Antarctic ice edge for Xentinel, a microscope slide of the bloodstream for Lysogenic), and Reelo, a phone app, gets a cinema ticket booth. Each project's own mascot waits by its door (Mewy, Ping, Shift, the Sketchy raccoon, Pip the Xentinel penguin, Reelo and Lyso, the Lysogenic germ): when you hover or focus a door its mascot does one small move, and their eyes follow the cursor. Clicking a door plays its short entrance; clicking the mascot plays the longer one, where the mascot says hi, leads the way and goes through first. Mewy stomps the PRESS START plate and the door breaks into 8-bit blocks; Ping's sonar rings (in ZeroSignal's yellow, green and blue) erase the door and the room opens as a circle; Shift rolls across the doorstep, the marquee types itself and the cabinet glitches apart in RGB slices. With the Glitch Type door focused, typing `glitch` opens it. The raccoon scribbles the Sketchy door out in pen, draws a new one and the paper tears open; Pip belly-slides into the Xentinel door and the screen dives Shallow, Mid, Deep (Dangkal, Sedang, Dalam in Indonesian) with a depth gauge and bubbles; Reelo rolls onto the booth's ticket, tears it and a film-leader countdown runs 3, 2, 1. Pulling the ticket's stub down tears it yourself and opens the booth. Lyso hops onto its door, a mint scan ring fills around it, the door turns mint (infected) and bursts into a swarm of tiny Lysos, and the room grows out of the doorway as a wobbly cell membrane. Each door has a porthole in its upper half, framed in the door's own style (a pixel ring, a navy outline with a hard shadow, neon tubes, a pen circle, a hole in the ice, a microscope eyepiece; on Reelo the clip fills the booth window and the shutter rolls higher). Hovering or tabbing to a door plays a 3.5 s silent clip of the live site scrolling down (Mewing Academy and Glitch Type don't scroll, so theirs show the site's own motion). On phones, the door that rests in the middle of the hall for a second plays its clip once, and turning the hall stops it. With reduced motion or a data saver on, the porthole shows a still frame. Clips are made only the first time a door needs one. Below the doors: a link to my [3D gallery of every project](https://sliding-url.vercel.app), and a "More work" list that includes team builds. A row can carry two links (live site and code) with `more__link--duo`, as Usaha Baru does. On computers with a mouse, hovering a row shows a small screenshot of that site that follows the cursor (`data-peek` on the row's `<li>`, images in `assets/peeks-more/`, 640 x 400 WebP).
- Dark design, in English / Bahasa Indonesia.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
npx serve .
```

## Customising

- **Projects:** door markup is in the `PROJECTS` section of `index.html`. The project room text and links live in the `PROJECTS` object in `js/main.js`. Screenshots are in `assets/covers/` as WebP (quality 80); the door covers load only when the hall comes near (`data-cover` on `.door__inside`).
- **Add a project:** copy a `slot--live` door and give it `data-project="<id>"`, a background image on `.door__inside`, its own `door--<theme>` class with an SVG `.door__art` on the leaf, and add `<id>` to `PROJECTS`. Covers are 1200 x 750 WebP screenshots of the live site, set as `data-cover` on the door's `.door__inside`. Add the project's mascot as a `.mascot` button in its slot and a line in `CAST` in `js/main.js`; the pixel mascots in `assets/mascots/` are sprite sheets rendered from each project's own drawing code, one frame after another in a row. SVG mascots (the raccoon, Pip) are inlined from their project's own components; give one `blink: 'eyes'` in `CAST` to have it blink with the `is-blink` class. In `CAST`, `tell` is the hover move (sprite frames, plus `.is-tell` CSS) and `look` is how it follows the cursor (`flip`, `swing`, `nudge` or `eyes` with a `pupils` selector). A door's own way of opening goes in `ENTRANCES[<id>]` as `short` and `long` async steps, with optional `portal` keyframes, `portalMs`, `portalEase` and `onPortal` (things that ride on the zoom, like the depth gauge); doors without one swing open. For the porthole, add `<span class="peek peek--<theme>" data-peek="<id>" aria-hidden="true"></span>` in the leaf (before the plate), a frame for `.peek--<theme>` in `css/style.css`, and `assets/peeks/<id>.webm`, `.mp4` and `.webp`: 240 x 240 frames of the site at an 820 x 820 window, 70 frames at 20 fps, encoded with ffmpeg as VP9 (`-crf 40`) and H.264 (`-crf 28 -movflags +faststart`), plus the first frame as the WebP poster. Smaller projects go in the "More work" list (give the `<li>` a `data-peek` screenshot); add `<small class="more__team">Team</small>` after the name for team builds. Keep the "Live projects online" number in the stats row up to date.
- **Solar system:** planet sizes, orbits and painted textures are `PLANETS` and `PAINT` in `js/space.js`, and the explorable space is `BORDER_C` / `BORDER_R`. Comet timing is in `updateComets`. The intro timeline (`T_SWEEP`, `T_GATHER`, `T_READY`) is at the top of `js/intro.js`, and flight speed and the click-to-fly distances are in `updateFly` and `flyTo`.
- **Indonesian text:** all translations live in `js/i18n.js`. English is the key, Indonesian is the value.
- **Photo:** `assets/portrait.jpg` (hero) and `assets/profile.jpg` (the photo in the Person data for search engines).
- **CV:** replace `assets/Steven_Widinata_CV.pdf`. Keep it small: the current one is a single image, scaled to 2304 px wide.
- **Share preview:** `assets/og.jpg`, a 1200 x 630 shot of the hero (without the header and buttons). Re-shoot it when the hero changes. The Person data for search engines is the `application/ld+json` block in the `<head>`; `robots.txt` and `sitemap.xml` sit at the root.
- **Headers:** `vercel.json` caches images for a day and sets a few security headers. The CV is not cached, so a new one shows up straight away.

## Structure

```
index.html          page markup
css/style.css       styles
js/main.js          interactions: language, menu, journey, doors
js/space.js         3D space: sun, planets, stars, comets (three.js)
js/intro.js         intro: comet trail → name, free flight, click to fly, dive into the sun
js/i18n.js          Indonesian translations
assets/             photos, CV, favicon, project screenshots
```
