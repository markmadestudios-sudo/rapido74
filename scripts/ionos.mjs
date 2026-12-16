// Puts the finished site in ionos/, ready to upload. Run with: npm run ionos
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const priv = "ionos/rapido74-privado";
rmSync("ionos/rapido74", { recursive: true, force: true });
cpSync("out", "ionos/rapido74", { recursive: true });
mkdirSync(priv, { recursive: true });
// Second lock, in case this folder ever ends up inside a public one
writeFileSync(`${priv}/.htaccess`, "Require all denied\n");
// Never overwrite a config that already has real keys in it
if (!existsSync(`${priv}/config.php`)) {
  writeFileSync(`${priv}/config.php`, `<?php
// Private. Upload next to the rapido74 folder, never inside it.
return [
    'RESEND_API_KEY' => '',
    'CONTACT_TO_EMAIL' => '',
    'CONTACT_FROM_EMAIL' => '', // empty until your domain is verified in Resend, then: 'Rapido 74 <web@yourdomain>'
    'TURNSTILE_SECRET_KEY' => '', // optional
];
`);
}

const html = readFileSync("out/index.html", "utf8");
console.log("\nReady: ionos/rapido74 and ionos/rapido74-privado");
if (html.includes("rapido74.example")) console.warn("MISSING  NEXT_PUBLIC_SITE_URL in .env.local (your domain). Links and share image point to a fake address.");
if (html.includes("schedules/TODO")) console.warn("MISSING  NEXT_PUBLIC_BOOKING_URL in .env.local. The booking button does not work.");
if (html.includes("noindex")) console.warn("HIDDEN   from Google until ALLOW_INDEXING=true in .env.local.");
