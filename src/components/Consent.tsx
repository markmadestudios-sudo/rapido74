"use client";

import { Analytics } from "@vercel/analytics/next";
import { CookieBanner, GooeyFab, useConsent } from "./widgets";

/** Analytics only mounts after the visitor accepts. */
export function Consent() {
  const [consent, setConsent] = useConsent();
  return (
    <>
      <CookieBanner consent={consent} setConsent={setConsent} />
      {consent === "yes" && <Analytics />}
      <GooeyFab />
    </>
  );
}
