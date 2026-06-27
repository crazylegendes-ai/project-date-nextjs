"use client";

import Script from "next/script";
import screensMarkup from "./screens-markup.json";

export default function Page() {
  return (
    <>
      <div id="app" dangerouslySetInnerHTML={{ __html: screensMarkup.innerHtml }} />
      <Script src="/project-date.js" strategy="afterInteractive" />
    </>
  );
}
