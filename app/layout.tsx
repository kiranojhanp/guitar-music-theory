import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { HOMEPAGE } from "@/constants/app-metadata";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: HOMEPAGE.TITLE,
  description: HOMEPAGE.DESCRIPTION,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="min-h-screen">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        {/* Top row (fixed height) */}
        <header className="h-32 flex-none flex items-center justify-center px-6"></header>

        {/* Main content: flex-1 makes it take up all available space*/}
        <main className="flex-1 flex flex-col">{children}</main>

        {/* Bottom row (fixed height) */}
        <footer className="h-32 flex-none flex items-center justify-center px-6"></footer>
      </body>
    </html>
  );
}
