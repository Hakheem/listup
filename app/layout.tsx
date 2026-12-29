import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


export const metadata: Metadata = {
  title: 'BiznaMtaani — Workspace Overview',
  description:
    'Manage your businesses, track profile views and enquiries, and grow your digital readiness across your workspace.',
  openGraph: {
    title: 'BiznaMtaani — Workspace Overview',
    description:
      'Manage your businesses, track profile views and enquiries, and grow your digital readiness across your workspace.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'BiznaMtaani — Workspace Overview',
    description:
      'Manage your businesses, track profile views and enquiries, and grow your digital readiness across your workspace.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full",
        "antialiased",
        geistSans.variable,
        geistMono.variable,
        "font-sans"
      )}
    >
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
