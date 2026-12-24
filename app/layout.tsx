import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/app/providers";
import { ENABLE_CUSTOM_CURSOR } from "@/lib/siteConfig";
import { CURSOR_CSS, CustomCursor } from "@/components/CustomCursor";
import {
  PRELOADER_CSS,
  PRELOADER_SCRIPT,
  Preloader,
} from "@/components/Preloader";

export const metadata: Metadata = {
  metadataBase: new URL("https://artifact-theta-two.vercel.app"),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/assets/favicon.svg" type="image/svg+xml" />
        <style dangerouslySetInnerHTML={{ __html: PRELOADER_CSS }} />
        {ENABLE_CUSTOM_CURSOR ? (
          <style dangerouslySetInnerHTML={{ __html: CURSOR_CSS }} />
        ) : null}
        <link rel="stylesheet" href="/assets/artifact.css" />
        <link rel="stylesheet" href="/assets/viewer.css?v=2" />
        <link rel="stylesheet" href="/assets/people.css" />
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var p=new URLSearchParams(location.search).get("page");if(p&&p!=="main")document.documentElement.classList.add("is-page-pending")}catch(e){}`,
          }}
        />
        <script dangerouslySetInnerHTML={{ __html: PRELOADER_SCRIPT }} />
      </head>
      <body>
        <Preloader />
        <Providers>{children}</Providers>
        {ENABLE_CUSTOM_CURSOR ? <CustomCursor /> : null}
      </body>
    </html>
  );
}
