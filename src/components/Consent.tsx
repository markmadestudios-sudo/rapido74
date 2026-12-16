"use client";

import Script from "next/script";
import { gaId } from "@/lib/site";
import { CookieBanner, GooeyFab, useConsent } from "./widgets";

/** No analytics ID: no tracking, so nothing to ask. Otherwise Google Analytics loads only after the visitor accepts. */
export function Consent() {
  const [consent, setConsent] = useConsent();
  return (
    <>
      {gaId && <CookieBanner consent={consent} setConsent={setConsent} />}
      {gaId && consent === "yes" && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} />
          <Script id="ga">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${gaId}")`}</Script>
        </>
      )}
      <GooeyFab />
    </>
  );
}
