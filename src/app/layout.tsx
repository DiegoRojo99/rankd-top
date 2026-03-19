import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Rankd - Rank Anything, Your Way",
  description: "Create, share, and customize ranked lists for anything you care about.",
};

import { ListOrdered } from "lucide-react";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-cream">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 glass border-b-2 border-stone-950 bg-cream">
          <div className="container mx-auto px-4 md:px-8 max-w-6xl">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 bg-orange-500 rounded-lg border-2 border-stone-950 shadow-hard-sm flex items-center justify-center">
                  <ListOrdered className="w-5 h-5 text-white" />
                </div>
                <span className="font-heading text-xl font-bold text-stone-950">Rankd</span>
              </div>
              <div className="flex items-center gap-3"></div>
            </div>
          </div>
        </nav>
        <main className="flex-1 pt-16">{children}</main>
        {/* Footer */}
        <footer className="py-8 bg-stone-950 text-stone-400">
          <div className="container mx-auto px-4 md:px-8 max-w-6xl">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <ListOrdered className="w-4 h-4 text-white" />
                </div>
                <span className="font-heading text-lg font-bold text-white">Rankd</span>
              </div>
              <p className="text-sm">
                © {new Date().getFullYear()} Rankd. All rights reserved.
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
