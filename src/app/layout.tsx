import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Cairo, Geist, Geist_Mono } from "next/font/google";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  getTextDirection,
} from "@/i18n/locales";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "FlamingStore | متجر معدات الصيد",
    template: "%s | FlamingStore",
  },
  description:
    "متجر FlamingStore لمعدات الصيد ومساحة إدارة المتجر الآمنة.",
};

/**
 * Applies the saved locale before the body paints. The root layout itself
 * never reads cookies so routes can still prerender a static shell; the
 * cookie-reading localized sections stream inside Suspense boundaries.
 */
const localeBootstrapScript = `(function(){try{var name=${JSON.stringify(
  LOCALE_COOKIE_NAME,
)};var match=document.cookie.match(new RegExp('(?:^|; )'+name+'=([^;]+)'));var locale=match?decodeURIComponent(match[1]):'${DEFAULT_LOCALE}';if(locale!=='ar'&&locale!=='en'){locale='${DEFAULT_LOCALE}';}var root=document.documentElement;root.lang=locale;root.dir=locale==='ar'?'rtl':'ltr';root.dataset.locale=locale;}catch(error){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      dir={getTextDirection(DEFAULT_LOCALE)}
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${cairo.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeBootstrapScript }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
