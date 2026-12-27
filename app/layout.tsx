import type { Metadata, Viewport } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { isSignedIn } from "@/lib/auth";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource/dela-gothic-one/latin-400.css";
import "./latin-fonts.css";
import "./globals.css";

export const metadata: Metadata = {
  // Shared links need the whole address of the preview picture, app/opengraph-image.png.
  metadataBase: new URL("https://niholearn.chiai.my"),
  title: "NihoLearn | Write Japanese. Build your street.",
  description: "Learn to write kana stroke by stroke and build a town from what you know, then words, stories and JLPT study.",
  openGraph: { type: "website", siteName: "NihoLearn" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "NihoLearn" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#D5C4FB" },
    { media: "(prefers-color-scheme: dark)", color: "#1E1440" },
  ],
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const signedIn = await isSignedIn();

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var saved = JSON.parse(localStorage.getItem('niholearn-storage') || '{}').state || {};
                  var night = saved.appearance === 'night' ||
                    (saved.appearance !== 'day' && matchMedia('(prefers-color-scheme: dark)').matches);
                  document.documentElement.classList.toggle('dark', night);
                  var ask = saved.movement !== 'on' && saved.movement !== 'off' &&
                    matchMedia('(prefers-reduced-motion: reduce)').matches;
                  document.documentElement.classList.toggle('still', ask || saved.movement === 'off');
                  document.documentElement.toggleAttribute('data-ask-movement', ask);
                  document.documentElement.toggleAttribute('data-hide-romaji', saved.showRomaji === false);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <AppShell signedIn={signedIn}>{children}</AppShell>
        <SpeedInsights />
      </body>
    </html>
  );
}
