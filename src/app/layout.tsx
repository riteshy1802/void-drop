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
  title: "Void Drop - No-Registration File Sharing & Instant Online Clipboard",
  description: "Anonymous file upload with zero-knowledge encryption. Send large files free, no account needed. Instant online clipboard for secure file transfer.",
  keywords: [
    "online clipboard",
    "go online clipboard",
    "shrib",
    "file sharing",
    "upload files",
    "transfer files",
    "audio",
    "video",
    "images",
    "any file",
    "no-registration file sharing",
    "instant online clipboard",
    "anonymous file upload",
    "direct link file transfer",
    "account-free temporary storage",
    "one-click file share",
    "browser-to-browser file transfer",
    "guest upload service",
    "zero-knowledge encrypted transfer",
    "end-to-end encrypted clipboard",
    "self-destructing file links",
    "burn-on-read private note",
    "password protected file hosting",
    "encrypted ephemeral storage",
    "secure pastebin alternative",
    "privacy-first file sharing",
    "cross-platform cloud clipboard",
    "sync clipboard between PC and mobile",
    "collaborative markdown notepad",
    "code snippet sharing tool",
    "raw text hosting",
    "developer-friendly file API",
    "temporary web-board for teams",
    "remote clipboard manager",
    "send large files free",
    "big file transfer service",
    "high-speed video file sharing",
    "uncompressed image upload",
    "batch file transfer online",
    "transfer 2GB+ files free",
    "cloud buffer for large assets",
    "secure file transfer",
    "temporary file sharing",
    "ephemeral storage",
    "encrypted file upload",
    "free file sharing",
    "instant file transfer",
    "share files online"
  ],
  authors: [{ name: "Void Drop" }],
  creator: "Void Drop",
  publisher: "Void Drop",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app/",
    siteName: "Void Drop",
    title: "Void Drop - No-Registration File Sharing & Instant Online Clipboard",
    description: "Anonymous file upload with zero-knowledge encryption. Send large files free, no account needed.",
    images: [
      {
        url: `${process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app"}/opengraph.png`,
        width: 1200,
        height: 630,
        alt: "Void Drop - Secure File Sharing Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Void Drop - No-Registration File Sharing & Instant Online Clipboard",
    description: "Anonymous file upload with zero-knowledge encryption. Send large files free, no account needed.",
    images: [`${process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app"}/opengraph.png`],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Void Drop",
  },
  themeColor: "#CCFF00",
  viewport: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover",
  alternates: {
    canonical: process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta property="og:image" content={`${process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app"}/opengraph.png`} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="mobile-web-app-capable" content="yes" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              "name": "Void Drop",
              "description": "Anonymous file upload with zero-knowledge encryption. Send large files free, no account needed. Instant online clipboard for secure file transfer.",
              "url": process.env.NEXT_PUBLIC_APP_URL || "https://void-drop-six.vercel.app/",
              "applicationCategory": "UtilitiesApplication",
              "operatingSystem": "Any",
              "offers": {
                "@type": "Offer",
                "price": "0",
                "priceCurrency": "USD"
              },
              "featureList": [
                "No-registration file sharing",
                "Anonymous file upload",
                "Zero-knowledge encrypted transfer",
                "Send large files free",
                "Instant online clipboard",
                "Password protected files",
                "Self-destructing file links",
                "Cross-platform clipboard sync",
                "Code snippet sharing",
                "Temporary file storage"
              ]
            })
          }}
        />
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
