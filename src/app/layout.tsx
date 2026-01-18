import type { Metadata } from "next";
import { Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FloatingChat } from "@/components/layout/FloatingChat";
import { Toaster } from "@/components/ui/sonner";
import { Providers } from "@/providers/Providers";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "gof IT Solutions | Smart Digital Solutions for Modern Businesses",
  description:
    "gof IT Solutions delivers innovative web development, mobile apps, AI training, and data services. Based in Addis Ababa, Ethiopia, we help startups and enterprises succeed digitally.",
  keywords: [
    "IT Solutions",
    "Web Development",
    "Mobile App Development",
    "AI Training",
    "Data Entry",
    "Ethiopia",
    "Addis Ababa",
    "Software Development",
  ],
  authors: [{ name: "gof IT Solutions" }],
  openGraph: {
    title: "gof IT Solutions | Smart Digital Solutions",
    description:
      "Web Development • Mobile Apps • AI Training • Data Services",
    type: "website",
    locale: "en_US",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${plusJakarta.variable} ${ibmPlexMono.variable} font-sans antialiased`}
      >
        <Providers>
          <Navbar />
          <main className="min-h-screen">{children}</main>
          <Footer />
          <FloatingChat />
          <Toaster position="top-right" />
        </Providers>
      </body>
    </html>
  );
}
