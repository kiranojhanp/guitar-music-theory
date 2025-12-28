import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { HOMEPAGE } from "@/constants/app-metadata";
import { ReactScan } from "@/components/react-scan";
import JotaiProvider from "@/jotai/jotai-provider";

const isDev = process.env.NODE_ENV === "development";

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
      {!!isDev && <ReactScan />}
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-y-hidden max-h-screen flex flex-col`}
      >
        <JotaiProvider>{children}</JotaiProvider>
      </body>
    </html>
  );
}
