import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Cinematic3DPageTransition from "@/components/effects/Cinematic3DPageTransition";
import MobileScroll3DEffect from "@/components/effects/MobileScroll3DEffect";
import { getSiteUrl } from "@/lib/seo";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ZARQAAN | Premium Men's Lifestyle & Fashion",
    template: "%s | ZARQAAN",
  },
  description:
    "ZARQAAN — সম্পূর্ণ পেশাদার ও আধুনিক ই-কমার্স প্ল্যাটফর্ম। প্রিমিয়াম পাঞ্জাবি, ফরমাল শার্ট, পোলো, হুডি ও ফ্যাশন কালেকশন সারা বাংলাদেশে দ্রুত ক্যাশ অন ডেলিভারিতে।",
  keywords: [
    "ZARQAAN",
    "zarqaan.shop",
    "Panjabi Collection Bangladesh",
    "Premium Men's Fashion Dhaka",
    "Formal Shirts Bangladesh",
    "Luxury Apparel Bangladesh",
    "Online Clothing Store Bangladesh",
    "পাঞ্জাবি কালেকশন",
    "মেন্স ফ্যাশন",
  ],
  authors: [{ name: "ZARQAAN" }],
  creator: "ZARQAAN",
  publisher: "ZARQAAN",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "ZARQAAN",
    title: "ZARQAAN | Premium Men's Lifestyle & Fashion",
    description:
      "প্রিমিয়াম পাঞ্জাবি, ফরমাল শার্ট, টি-শার্ট, হুডি ও এক্সক্লুসিভ মেন্স ফ্যাশন কালেকশন — সারা দেশে দ্রুত হোম ডেলিভারি ও ক্যাশ অন ডেলিভারি।",
    images: [
      {
        url: "/images/logo.jpg",
        width: 800,
        height: 800,
        alt: "ZARQAAN Luxury Apparel",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ZARQAAN | Premium Men's Lifestyle & Fashion",
    description:
      "প্রিমিয়াম পাঞ্জাবি, ফরমাল শার্ট ও এক্সক্লুসিভ ফ্যাশন কালেকশন — সারা বাংলাদেশে হোম ডেলিভারি।",
    images: ["/images/logo.jpg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light" style={{ colorScheme: "light" }} suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              try {
                localStorage.removeItem('zarqaan_theme');
                document.documentElement.classList.remove('dark');
                document.documentElement.classList.add('light');
              } catch (_) {}
            `,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-white text-black`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "Organization",
                  name: "ZARQAAN",
                  url: siteUrl,
                  logo: `${siteUrl}/images/logo.jpg`,
                },
                {
                  "@type": "WebSite",
                  name: "ZARQAAN",
                  url: siteUrl,
                  potentialAction: {
                    "@type": "SearchAction",
                    target: `${siteUrl}/products?q={search_term_string}`,
                    "query-input": "required name=search_term_string",
                  },
                },
              ],
            }),
          }}
        />
        <Cinematic3DPageTransition />
        <MobileScroll3DEffect />
        {children}
      </body>
    </html>
  );
}
