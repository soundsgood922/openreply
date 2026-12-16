import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Noto_Sans_TC } from "next/font/google";
import { cn } from "@/lib/utils";

// Traditional Chinese UI font. CJK glyphs are served in unicode-range slices,
// so only the characters a page uses are downloaded; preloading is off for
// the same reason.
const notoSansTC = Noto_Sans_TC({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  preload: false,
});

const SITE_TITLE = "聲藝留言機器人︱後台管理";
const SITE_DESCRIPTION = "IG／FB 留言自動回覆與私訊管理";

export const metadata: Metadata = {
  // Absolute base for og:image and other links that previews (Notion, LINE,
  // Slack) fetch from outside the site.
  metadataBase: new URL(process.env.NEXTAUTH_URL ?? "https://openreply-metavoice1.vercel.app"),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  applicationName: SITE_TITLE,
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "聲藝留言機器人",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  // Link previews. Every page shares one title and image, since the pages
  // themselves sit behind the login.
  openGraph: {
    type: "website",
    siteName: SITE_TITLE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "zh_TW",
    images: [{ url: "/og.png?v=2", width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/og.png?v=2"],
  },
};

export const viewport: Viewport = {
  themeColor: "#f3f4ef",
  width: "device-width",
  initialScale: 1,
  // Installed on iOS the app owns the full screen, notch included; the safe
  // area insets below keep content clear of the system UI.
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW" className={cn("h-full", "font-sans", notoSansTC.variable)}>
      <body
        className="min-h-full bg-background text-foreground font-sans antialiased"
        // Clears the home indicator when installed; 0 everywhere else.
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        {children}
        <Analytics />
      </body>
    </html>
  );
}
