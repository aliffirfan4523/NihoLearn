import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { UserMenu } from "@/components/auth/UserMenu";
import { getCurrentUser } from "@/lib/auth";
import { SpeedInsights } from "@vercel/speed-insights/next";
import "@fontsource/zen-kaku-gothic-new/500.css";
import "@fontsource/zen-kaku-gothic-new/700.css";
import "@fontsource/zen-kaku-gothic-new/900.css";
import "@fontsource/klee-one/400.css";
import "@fontsource/klee-one/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "NihoLearn | 日本語トラッカー",
  description: "Japanese learning progress tracker for kana and JLPT study.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const signedIn = Boolean(await getCurrentUser());

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var storage = localStorage.getItem('niholearn-storage');
                  if (storage) {
                    var parsed = JSON.parse(storage);
                    if (parsed && parsed.state && parsed.state.darkMode) {
                      document.documentElement.classList.add('dark');
                    }
                  }
                  var themeColor = localStorage.getItem('niholearn-theme-color');
                  if (themeColor) {
                    document.documentElement.setAttribute('data-theme-color', themeColor);
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <AppShell signedIn={signedIn} userMenu={<UserMenu />}>{children}</AppShell>
        <SpeedInsights />
      </body>
    </html>
  );
}
