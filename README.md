# Rapido 74 Taller

Next.js 16 + React 19 + React Three Fiber + GSAP + Lenis. Mobile first.

```powershell
npm run dev      # http://localhost:3000 (the contact form only works on IONOS, it needs PHP)
npm run ionos    # builds the folders to upload
```

## Put it online (IONOS Web Hosting)

1. Copy `.env.example` to `.env.local` and fill in your domain and the Google Calendar link.
2. Run `npm run ionos`. It creates `ionos/rapido74` (the site) and `ionos/rapido74-privado` (keys).
3. Put the Resend key and the inbox address in `ionos/rapido74-privado/config.php`.
4. In IONOS: switch on the SSL certificate, choose PHP 8, and point the domain at the folder `/rapido74`.
5. Upload both folders, side by side, to the top of the webspace (SFTP). Include the hidden file `.htaccess`.
6. Open the domain, send a test form, and check that `https://your-domain/rapido74-privado/config.php` gives a 404.

Site changes: run `npm run ionos` again and upload `ionos/rapido74`.

## Before launch (search the code for `TODO`)

1. `src/lib/site.ts`: email, and real, true **stats, team, reviews and prices**.
2. Legal pages are templates. Have them reviewed.
3. **Launch switch:** hidden from Google until `ALLOW_INDEXING=true` in `.env.local`. Then rebuild, upload, and submit `/sitemap.xml` in Google Search Console.

## Where things are

- 3D car and its parts: `src/components/Car3D.tsx` (systems, pieces, shell) and `src/lib/parts.ts` (texts, repair steps).
- Design tokens (one hue, `--h: 255`): top of `src/app/globals.css`. Change `--h` to recolour the whole site.
- Contact form: `public/api/cita.php`. Its checks repeat `src/lib/schema.ts`; change both together.
- Https, security headers and caching: `public/.htaccess`.

## The 3D car

`public/car.glb` is built by the scripts in `blender/`, not drawn by hand.

1. Change `blender/body.py` (bodywork) or `blender/mechanics.py` (engine, brakes, seats...).
2. In Blender, open `blender/build.py` in the Scripting tab and press Run. It only touches the scene called "Rapido74".
3. Run `npm run car` to compress it for the web.

Objects are named `system__position__piece`. How each piece flies out, and the camera angles, are in `src/lib/story.ts`.
