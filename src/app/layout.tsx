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


import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { UserProvider } from "@/context/UserContext";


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
        <UserProvider>
          {/* Navigation */}
          <Navigation />

          {/* Main Content */}
          <main className="flex-1 mt-20">{children}</main>

          {/* Footer */}
          <Footer />
        </UserProvider>
      </body>
    </html>
  );
}
