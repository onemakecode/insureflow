import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

import { CommandMenu } from "./components/command-menu";

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "INSUREFLOW — Plateforme SaaS d'Assurance",
  description: "La plateforme complète de gestion d'assurance, mutuelles, MGA et courtiers. UX de niveau Stripe, Linear et Notion.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body className={`${inter.className} antialiased bg-slate-50/50 min-h-screen`}>
        {children}
        <CommandMenu />
      </body>
    </html>
  );
}
