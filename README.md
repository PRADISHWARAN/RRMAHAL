# RR Mahal — a wedding journey

An immersive, scroll-driven 3D website for **RR Mahal, Mookambigai Nagar, near Gowri Theatre, Ponneri (Chennai 601204)**.
The visitor arrives at night as a guest: lamps light along a chalked kolam,
the gopuram arch is revealed tier by tier, the camera walks under the thoranam,
through the hall to the mandapam, past a film strip of the spaces, through a
glowing doorway into a 360° tour, to a panchangam-style booking calendar, and
finally backs out to a wide shot of the hall in its serial lights.

The React and Vite site uses Three.js for the walkthrough. A separate owner calendar uses Supabase Auth, Postgres and Realtime. Both pages build to static files.

## Working on it in VS Code

1. Install **Node.js 22 LTS** (20.19 or newer also works). Check with `node -v`.
2. Unzip, then in VS Code use **File → Open Folder…** and pick the `rr-mahal` folder.
3. Open a terminal (**Terminal → New Terminal**) and run:

```bash
npm install       # first time only: installs the exact versions in package-lock.json
npm run dev       # opens on http://localhost:5173 and reloads as you save
```

To try it on your phone, run `npm run dev -- --host` and open the Network
address it prints, with the phone on the same Wi-Fi.

Two URL switches help while editing: `?tier=low` (or `mid`, `high`) forces a
performance tier, and `?debug` exposes `window.__rig`, `__lenis`, `__scene`
and `__three` in the browser console.

## Try the calendar locally

Leave both Supabase environment variables empty. Start the development server with `npm run dev`. Open `/admin/?demo=1` on the local address Vite prints, then select **View public calendar**. Keep both tabs in the same browser profile on the same host and port.

1. Select a date in the owner panel. Choose **Mark as booked** and **Confirm**.
2. Select the same date on the guest calendar. It shows **Booked**, the date, and options to call or send a WhatsApp enquiry. These links use the configured phone number even in preview.
3. Choose **Reopen date** and **Confirm** in the owner panel. The normal enquiry form becomes available again.

Preview dates stay in this browser. Reopen them to clear your tests. Production builds exclude the demo. Without credentials the production owner panel shows a setup notice and the public calendar uses the static date list.

## Connect Supabase when ready

1. In the intended project, apply [the calendar migration](supabase/migrations/202612190001_rr_calendar.sql) once in the SQL Editor. It creates the date and membership tables, enables [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security), and publishes date changes via [Realtime](https://supabase.com/docs/guides/realtime/postgres-changes).
2. Create a confirmed [email and password account](https://supabase.com/docs/guides/auth/passwords) in Supabase Authentication for each owner. Copy the user's UUID. Run the following in the SQL Editor after replacing the placeholder.

   ```sql
   insert into public.rr_calendar_owners (user_id)
   values ('REPLACE_WITH_OWNER_UUID');
   ```

   To revoke editing rights, delete that UUID from `rr_calendar_owners`. Signing up alone grants no editing rights.
3. Copy `.env.example` to `.env.local` for local testing. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in the file and later in the hosting build environment. Only use the [publishable key](https://supabase.com/docs/guides/getting-started/api-keys) beginning with `sb_publishable_`. Vite exposes these values to visitors. Keep database passwords, secret keys and service-role keys out of the frontend.
4. Restart the development server or rebuild the deployment. Sign in at `/admin/` and enter any confirmed dates. Supabase replaces the static list when configured. Test the public calendar in a separate browser before launch.

Each lock covers a full day in Ponneri time. The calendar covers this month and the next 11 months. Keep the SQL insert policy and `booking.monthsAhead` in sync. The shared date table contains only `booked_on`. Customer details stay in the WhatsApp draft. Sending an enquiry never locks a date. The owner confirms reservations separately.

The public page starts fetching dates near the calendar. Both views refresh on database changes, when the tab becomes visible, when the connection returns and once a minute while visible. On a failed refresh the guest can contact the owner and the admin panel pauses edits.

## Putting a new version live

```bash
npm run build     # writes the finished site to dist/
npm run preview   # optional: check the built site on http://localhost:4173
```

On Netlify, open the project and use **Drop new files**: drag in the `dist`
folder, or a zip of what is inside it (with index.html at the top level). The
link stays the same. If the site moves to a new address (a new project, a
renamed site or a custom domain such as rrmahal.in), set `seo.url` in
`src/site.config.js` first and rebuild, because WhatsApp and Facebook load the
share image from that address.

Connecting a Git repo works too: `netlify.toml` and `vercel.json` already set
the build command (`npm run build`) and the output folder (`dist`).

---

## Venue details in `src/site.config.js`

Search the file for **REPLACE** and **VERIFY**. Selecting a day prepares an availability enquiry on WhatsApp. Only the venue can confirm a reservation.

| What | Where | Notes |
|---|---|---|
| Phone, WhatsApp | `contact` | +91 98408 08880, from the Google listing. **VERIFY** it is on WhatsApp. The WhatsApp field is digits only with the country code: `919840808880` |
| Live address | `seo.url` | Now `https://rrmahal.onrender.com/`. Link previews need this absolute URL, so change it and rebuild if the address changes |
| Meta Pixel ID | `meta.pixelId` | Injected into `<head>` at build. Nothing loads until it's a real numeric ID |
| Facts & facilities | `facts`, `facilities`, `rating` | From the Google listing and reviews: air-conditioned hall, 4.2 from 347 reviews, ample car parking. Add seating and dining capacity once the owner confirms them (up to 4 facts) |
| Photos | `photos` + `/public/photos/*.jpg` | Drop real photos in with the same file names. 3:2 landscape, ~1600 px wide, < 300 KB |
| 360° panoramas | `tour.nodes` + `/public/tour/*.jpg` | 2:1 equirectangular, 6000×3000+ (JPG 2–4 MB). Arrow directions are `links[].yaw` in degrees |
| Floor plan | `tour.nodes[].plan` + `src/components/tour/FloorPlan.jsx` | Current plan is schematic; redraw the rectangles from the real plan |
| Static bookings | `booking.booked` | Used only without Supabase. Dates use `YYYY-MM-DD`. Guests can contact the owner on booked days. |
| Extra muhurtham dates | `booking.muhurtham` | Add verified `YYYY-MM-DD` strings for dates without a published time. |
| Ambient sound | `audio.src` | Optional licensed nadaswaram/veena loop. Empty = built-in synthesised tanpura + veena (royalty-free) |
| Copy (EN + Tamil) | `copy` | Every visible sentence, both languages |
| Share image | `/public/og-image.jpg` | 1200×630, with the hall name, Ponneri and the tagline. If those change, replace it with any 1200×630 JPG |
| Footer credit | `credit` | Optional `{ label, url }` |

The map uses a keyless Google Maps embed (toned gold in CSS) and opens Google
Maps on tap. Coordinates come from the Google listing (plus code 85HM+CM
Ponneri): 13.3285363, 80.1841896.

### Tamil calendar updates

The guide in `src/lib/tamilDates.js` covers selected important days from December 2026 through 2027 and the 2027 wedding calendar. The public calendar shows upcoming dates within the rolling 12-month booking window. These entries never change bookings.

Wedding dates follow [Tamil Daily Calendar](https://www.tamildailycalendar.com/tamil_muhurtham_dates.php?Year=2027). The [timing comparison](https://itsmy.wedding/blog/muhurtham-dates-2027-tamil) gives general IST windows. Check the final time with the family's priest. Festival highlights follow [Drik Panchang for Chennai](https://www.drikpanchang.com/tamil/tamil-calendar.html?geoname-id=1264527&year=2027). Lunar days follow the Tamil observance dates for [Pournami](https://www.jothidaragasiyam.com/pournami-dates-2027) and [Amavasai](https://www.jothidaragasiyam.com/amavasai-dates-2027).

As each new year enters the booking window, add verified `YYYY-MM-DD` entries to `weddingTimes` and `importantDays` and rebuild. Use same-day `HH:mm-HH:mm` in 24-hour IST or `null` to show “Confirm time”. Give each important day both `en` and `ta` names. Unlisted dates remain available for enquiry.

---

## Marketing events (Meta Pixel)

| Event | Fired when |
|---|---|
| `PageView` | page load (in `index.html`) |
| `Lead` | the visitor continues to WhatsApp (sending happens in the app) |
| `Contact` | any WhatsApp or call tap (floating button, header, farewell) |

The enquiry opens WhatsApp **inside the tap** with a pre-filled message to the
owner (pop-up blockers allow it; Instagram/Facebook in-app browsers hand it to
the WhatsApp app). No payment, nothing stored.

---

## Performance tiers

Detected on load (`src/lib/perf.js`), then lowered automatically if the frame
rate drops (drei `PerformanceMonitor`). Force one with `?tier=low|mid|high`.

| | high (desktop) | mid (most phones) | low (older phones) |
|---|---|---|---|
| Post-processing | bloom + vignette | half-res bloom + vignette | none (flames carry their own halo) |
| Petals | 560 | 320 | 140 |
| Silk drapes | 26×22 cloth | 18×15 | 12×10, half rate |
| Floor reflection | yes | no | no |
| Pixel ratio | ≤ 2 | ≤ 1.5 | 1 |

Hundreds of diyas, petals, serial lights and dust are instanced or GPU-driven
(one draw call each). Light count never changes, so shaders never recompile
mid-scroll. The 3D loop pauses while the 360° tour or the enquiry form is open. Browsers without WebGL 2 get a static gallery and keep the booking and contact controls. The tour code is a
separate chunk, prefetched as the visitor approaches the portal.

---

## Where things are

```
src/
  site.config.js          every placeholder
  App.jsx                 page shell
  styles/global.css       colours, type and layout of the HTML sections
  lib/                    store, scroll→camera journey and keyframes, i18n, tiers, Pixel/WhatsApp,
                          Tamil month helpers, kolam generator, ambient sound
  three/
    layout.js             world positions and camera keyframe exports
    CameraRig.jsx         scroll-driven spline camera
    Lights.jsx            lamp-driven lighting + environment
    world/                Sky, Ground (self-drawing kolam), Diyas, Gopuram,
                          Thoranam, Bells, Hall, SerialLights, Palms, Mandapam
                          (+ Cloth.js), LightShafts, Petals, FloatingFacts,
                          FilmStrip, Portal
  components/             Preloader, Header, Cursor, Grain, WhatsApp, photo
                          overlay, enquiry drawer, sections/, tour/
public/                   photos/, tour/ (360° panoramas), og-image.jpg, icons
```

**The kolams are real.** `src/lib/kolam.js` traces mirror curves on a dot
grid (the maths of sikku kolams) and searches seeded, rotationally symmetric
layouts, so the preloader, the entrance kolam (a diya on every dot), the
success state and the favicon are genuine single-line or few-stroke kolams.

Tamil text in 3D is drawn by the browser into canvas textures, so vowel signs
and conjuncts shape correctly (SDF text libraries don't handle Tamil).

Accessibility: keyboard focus is visible, reduced motion is respected
(lamps start lit, camera follows scroll without easing), the facts floating in
3D are also in the DOM for screen readers and search engines.
