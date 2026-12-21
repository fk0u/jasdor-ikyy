import type { Metadata, Viewport } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ToastContainer } from "@/components/ui/ToastContainer";
import { NetworkStatusMonitor } from "@/components/layout/NetworkStatusMonitor";
import { MotionProvider } from "@/components/layout/MotionProvider";
import { APP_NAME, APP_SUBTAGLINE, APP_TAGLINE } from "@/lib/constants";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-editorial",
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
});

export const metadata: Metadata = {
  title: `${APP_NAME} — ${APP_TAGLINE}`,
  description: `${APP_SUBTAGLINE}. Jasa order kopi Kopi Kenangan, Janji Jiwa, Tomoro Coffee, dan Fore langsung ke WhatsApp.`,
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/icons/icon-192x192.svg",
    apple: "/icons/icon-192x192.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#F6F4EE",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

// Synchronous FOUC-prevention script: defaults to Light Mode unless user saved "dark"
const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("ikyy-theme");var m=t==="dark"?"dark":"light";document.documentElement.classList.toggle("dark",m==="dark");var c=document.querySelector('meta[name="color-scheme"]');if(c)c.setAttribute("content",m);var tc=document.querySelector('meta[name="theme-color"]');if(tc)tc.setAttribute("content",m==="dark"?"#0D0F0D":"#F6F4EE");}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${jakarta.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
    >
      <head>
        <meta name="color-scheme" content="light" />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="font-sans antialiased bg-canvas text-ink selection:bg-sage/20 selection:text-sage">
        <MotionProvider>
          <NetworkStatusMonitor />
          <ToastContainer />
          {children}
        </MotionProvider>
      </body>
    </html>
  );
}
