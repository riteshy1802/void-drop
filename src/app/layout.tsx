import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import StoreProvider from "@/components/provider/StoreProvider";
import { Suspense } from "react";
import { Loading } from "@/components/loader/Loading";
import { MainLayout } from "@/components/provider/MainLayout";
import { TanstackProvider } from "@/components/provider/TanstackProvider";
import { ToasterWrapper } from "@/components/provider/ToasterWrapper";
import { DeviceDetector } from "@/components/provider/DeviceDetector";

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
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Void Drop",
  },
  themeColor: "#CCFF00",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased overflow-x-hidden`}
      >
        <TanstackProvider>
          <StoreProvider>
            <ToasterWrapper>
              <DeviceDetector />
              <MainLayout>
                <Suspense fallback={<Loading />}>
                    {children}
                </Suspense>
              </MainLayout>
            </ToasterWrapper>
          </StoreProvider>
        </TanstackProvider>
        <script dangerouslySetInnerHTML={{
          __html: `
            if ('serviceWorker' in navigator) {
              window.addEventListener('load', () => {
                navigator.serviceWorker.register('/sw.js').catch(() => {});
              });
            }
            
            if (window.matchMedia('(display-mode: standalone)').matches) {
              const s = document.createElement('div');
              s.innerHTML = \`<div style="position:fixed;inset:0;background:#000;color:#fff;display:flex;align-items:center;justify-content:center;z-index:9999;flex-direction:column;overflow:hidden"><style>@keyframes speeder{0%{transform:translate(2px,1px)}50%{transform:translate(-1px,3px)}100%{transform:translate(2px,-1px)}}@keyframes fazer1{0%{left:0}100%{left:-80px;opacity:0}}@keyframes fazer2{0%{left:0}100%{left:-100px;opacity:0}}@keyframes fazer3{0%{left:0}100%{left:-50px;opacity:0}}@keyframes fazer4{0%{left:0}100%{left:-150px;opacity:0}}@keyframes lf{0%{left:200%}100%{left:-200%;opacity:0}}@keyframes lf2{0%{left:200%}100%{left:-200%;opacity:0}}@keyframes lf3{0%{left:200%}100%{left:-100%;opacity:0}}@keyframes lf4{0%{left:200%}100%{left:-100%;opacity:0}}@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}</style><div style="position:relative;width:280px;height:140px;display:flex;align-items:center;justify-content:center;overflow:hidden"><div style="position:absolute;width:100%;height:100%"><span style="position:absolute;height:2px;width:20%;background:#fff;opacity:.1;top:20%;animation:lf .6s linear infinite"></span><span style="position:absolute;height:2px;width:20%;background:#fff;opacity:.1;top:40%;animation:lf2 .8s linear infinite"></span><span style="position:absolute;height:2px;width:20%;background:#fff;opacity:.1;top:60%;animation:lf3 .6s linear infinite"></span><span style="position:absolute;height:2px;width:20%;background:#fff;opacity:.1;top:80%;animation:lf4 .5s linear infinite"></span></div><div style="position:absolute;animation:speeder .4s linear infinite;z-index:10"><span style="height:5px;width:35px;background:#fff;position:absolute;top:-19px;left:60px;border-radius:2px 10px 1px 0"><span style="width:30px;height:1px;background:#fff;position:absolute;animation:fazer1 .2s linear infinite"></span><span style="width:30px;height:1px;background:#fff;position:absolute;top:3px;animation:fazer2 .4s linear infinite"></span><span style="width:30px;height:1px;background:#fff;position:absolute;top:1px;animation:fazer3 .4s linear infinite;animation-delay:-1s"></span><span style="width:30px;height:1px;background:#fff;position:absolute;top:4px;animation:fazer4 1s linear infinite;animation-delay:-1s"></span></span><div style="position:relative"><span style="position:absolute;width:0;height:0;border-top:6px solid transparent;border-right:100px solid #fff;border-bottom:6px solid transparent"><span style="content:'';height:22px;width:22px;border-radius:50%;background:#fff;position:absolute;right:-110px;top:-16px;display:block"></span><span style="content:'';position:absolute;border-right:55px solid #fff;border-bottom:16px solid transparent;top:-16px;right:-98px;display:block"></span></span><div style="position:absolute;height:12px;width:20px;background:#fff;border-radius:20px 20px 0 0;transform:rotate(-40deg);right:-125px;top:-15px"><span style="content:'';height:12px;width:12px;background:#fff;right:4px;top:7px;position:absolute;transform:rotate(40deg);border-radius:0 0 0 2px;display:block"></span></div></div></div></div><p style="font-size:1.25rem;font-weight:bold;font-style:italic;animation:pulse 2s ease-in-out infinite;margin-top:2rem">VOIDING...</p></div>\`;
              document.body.appendChild(s);
              setTimeout(() => s.remove(), 1500);
            }
          `
        }} />
      </body>
    </html>
  );
}
