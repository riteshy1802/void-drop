import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/components/provider/StoreProvider";
import { Suspense } from "react";
import { Loading } from "@/components/loader/Loading";
import { MainLayout } from "@/components/provider/MainLayout";
import { TanstackProvider } from "@/components/provider/TanstackProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Void Drop",
  description: `
    VOID-DROP is a high-stakes, temporary file-sharing and payload delivery platform designed for secure, ephemeral data transfer. 
    Moving away from traditional "Corporate SaaS" aesthetics, it utilizes a "Cyber-Brutalist" design language 
    with a focus on functionality and cyberpunk aesthetics. 

    Key Features:
    Cyber-Brutalist UI: The interface is characterized by high-contrast neon accents, thick borders, and a terminal-inspired interface.
    Secure Payload Injection: Users can "inject" raw text or file payloads into an EC2/S3-backed infrastructure.
    Ephemeral Storage: Every shared item is temporary, featuring a "shredding" countdown that visually tracks when the data will be permanently wiped from the system.
    Multi-Layered Security: It offers password-protected "Gatekeeper" views and a "Secret Mode" that triggers visual "scanline" overlays and flicker effects to signify classified status.
    Technical Previewing: The platform includes built-in syntax highlighting for code (using JetBrains Mono) and specialized viewers for PDFs and raw text.
  `,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-x-hidden`}
      >
        <TanstackProvider>
          <StoreProvider>
            <MainLayout>
              <Suspense fallback={<Loading />}>
                  {children}
              </Suspense>
            </MainLayout>
          </StoreProvider>
        </TanstackProvider>
      </body>
    </html>
  );
}
