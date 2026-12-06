import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Cinematic3DPageTransition from "@/components/effects/Cinematic3DPageTransition";
import MobileScroll3DEffect from "@/components/effects/MobileScroll3DEffect";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZARQAAN | Premium Men's Lifestyle & Fashion",
  description: "ZARQAAN — সম্পূর্ণ পেশাদার ও আধুনিক ই-কমার্স প্ল্যাটফর্ম। প্রিমিয়াম পাঞ্জাবি, শার্ট ও ফ্যাশন কালেকশন।",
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
        <Cinematic3DPageTransition />
        <MobileScroll3DEffect />
        {children}
      </body>
    </html>
  );
}
