import type { Metadata, Viewport } from "next";
import { Big_Shoulders, Geist } from "next/font/google";
import { ViewTransitions } from "next-view-transitions";
import "./globals.css";

const bigShoulders = Big_Shoulders({
  variable: "--font-big-shoulders",
  weight: ["800", "900"],
  adjustFontFallback: false,
  subsets: ["latin", "latin-ext", "vietnamese"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin", "latin-ext", "cyrillic"],
});

const title =
  "Blue Efes Restaurant | Turkish Charcoal Grill & Meze in Shrewsbury";
const description =
  "Blue Efes is a Turkish charcoal grill and meze house in Shrewsbury: meze for the table, skewers over live coals, bread from the oven. See the menu and book a table.";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  ),
  title,
  description,
  applicationName: "Blue Efes",
  keywords: [
    "Blue Efes",
    "Blue Efes Restaurant",
    "Blue Efes Turkish Restaurant",
    "Turkish restaurant",
    "Turkish charcoal grill",
    "ocakbaşı",
    "meze",
    "Turkish meze",
    "kebab",
    "book a table",
    "Turkish restaurant Shrewsbury",
    "meze Shrewsbury",
  ],
  appleWebApp: { title: "Blue Efes", statusBarStyle: "default" },
  openGraph: {
    title,
    description,
    siteName: "Blue Efes",
    locale: "en_GB",
    type: "website",
  },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#f3efe6",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ViewTransitions>
      <html
        lang="en-GB"
        className={`${bigShoulders.variable} ${geist.variable}`}
      >
        <body className="bg-paper text-ink">
          <noscript>
            <style>{`
            [style*="opacity:0"], [style*="opacity: 0"] { opacity: 1 !important; }
            .line-mask > * { transform: none !important; }
            .line-mask { overflow: visible; }
          `}</style>
          </noscript>
          <a
            href="#main"
            className="pill pill-gold sr-only z-[110] focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to content
          </a>
          {children}
        </body>
      </html>
    </ViewTransitions>
  );
}
