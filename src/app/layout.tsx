import type { Metadata } from "next";
import Script from "next/script";
import { Suspense } from "react";
import { WebsiteAnalyticsTracker } from "@/components/analytics/WebsiteAnalyticsTracker";
import { NeedHelpButton } from "@/components/landing/NeedHelpButton";
import "./globals.css";

import { ClientProvider } from "@/components/ClientProvider";
import { BlogAuthProvider } from "@/context/AuthContext";
import { SITE_URL } from "@/lib/seo";


export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  title: "Sellers Login | Your Business Growth Partner | E-commerce Making Platform",
  description:
    "Sellers Login is the all-in-one e-commerce platform that helps businesses create, manage, and scale their online stores with professional websites, automation, marketing tools, and inventory management.",
  openGraph: {
    title: "Sellers Login | Your Business Growth Partner | E-commerce Making Platform",
    description:
      "The all-in-one e-commerce platform for ambitious businesses. A professional store, advanced dashboard, and inbuilt global payments in one place.",
    type: "website",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
  },
  verification: {
    google: "XG1__8RDXJOQgYPW6k4uOtK11cCaPaxPUNJcSgs36go",
  },
  other: {
    "facebook-domain-verification": "7i0cyqq95aam0ac12gsywt3niirx2z",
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
        <Script id="openai-pixel" strategy="beforeInteractive">
          {`!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"VK4stTS82TS2iUvW98WFKU",debug:true});`}
        </Script>
      </head>
      <body className="min-h-full antialiased font-sans">
        <ClientProvider><BlogAuthProvider>
          <Suspense fallback={null}>
            <WebsiteAnalyticsTracker />
          </Suspense>
          {children}
          <NeedHelpButton />
        </BlogAuthProvider></ClientProvider>
      </body>
    </html>
  );
}
