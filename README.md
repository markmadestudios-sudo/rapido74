# Rapido 74 Taller

Next.js 16 + React 19 + React Three Fiber + GSAP + Lenis. Mobile first.

```powershell
npm run dev      # http://localhost:3000
npm run build
npm run start
```

## Before launch (search the code for `TODO`)

1. `src/lib/site.ts`: phone, WhatsApp, email, address, hours, owner name and tax ID, real domain.
2. **Reserva cita**: paste your Google Calendar appointment-schedule link into `NEXT_PUBLIC_BOOKING_URL` (or `bookingUrl` in `site.ts`).
3. `src/lib/site.ts`: replace the placeholder **stats, team and reviews** with real, true data. Do not publish invented numbers or reviews.
4. Legal pages (`/privacidad`, `/terminos`) are templates. Have them reviewed and fill in the owner data.
5. Copy `.env.example` to `.env.local` (local) and add the same variables in Vercel → Settings → Environment Variables:
   - `RESEND_API_KEY`, `CONTACT_TO_EMAIL`: so form requests reach your inbox (server only).
   - Optional Cloudflare Turnstile: `NEXT_PUBLIC_TURNSTILE_SITEKEY` + `TURNSTILE_SECRET_KEY`.
6. **Launch switch:** the site is hidden from Google (noindex) until you add `ALLOW_INDEXING=true` in Vercel and redeploy. Do this only when the content is real.
7. Deploy to Vercel, connect the domain (https is forced), then submit `/sitemap.xml` in Google Search Console.

## Where things are

- 3D car and its parts: `src/components/Car3D.tsx` (systems, pieces, shell) and `src/lib/parts.ts` (texts, repair steps).
- Design tokens (one hue, `--h: 255`): top of `src/app/globals.css`. Change `--h` to recolour the whole site.
- Form validation shared by browser and server: `src/lib/schema.ts`; API: `src/app/api/cita/route.ts`.

## The 3D car

`public/car.glb` is built by the scripts in `blender/`, not drawn by hand.

1. Change `blender/body.py` (bodywork) or `blender/mechanics.py` (engine, brakes, seats...).
2. In Blender, open `blender/build.py` in the Scripting tab and press Run. It only touches the scene called "Rapido74".
3. Run `npm run car` to compress it for the web.

Objects are named `system__position__piece`. How each piece flies out, the camera angles and the scroll chapters are in `src/lib/story.ts`.
