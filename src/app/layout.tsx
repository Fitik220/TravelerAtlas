import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";
import { GlobalChrome } from "@/components/GlobalChrome";
import { LanguageProvider } from "@/components/LanguageProvider";
import { RealFeelingLayer } from "@/components/RealFeelingLayer";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Traveler Atlas — Premium Travel Intelligence",
  description: "AI-powered trip planning, tour pricing and country intelligence.",
  openGraph: {
    title: "Traveler Atlas — Premium Travel Intelligence",
    description: "AI-powered trip planning, tour pricing and country intelligence.",
    url: "https://traveler-atlas.vercel.app",
    siteName: "Traveler Atlas",
    images: [{ url: "https://traveler-atlas.vercel.app/og.png", width: 1200, height: 630 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Traveler Atlas",
    description: "Premium travel intelligence platform.",
    images: ["https://traveler-atlas.vercel.app/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider>
          <LanguageProvider>
            <AuthProvider>
              <RealFeelingLayer />
              <GlobalChrome />
              {children}
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
