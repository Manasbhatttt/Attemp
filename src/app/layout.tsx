import type { Metadata, Viewport } from "next";
import { Dela_Gothic_One, IBM_Plex_Mono, Shippori_Mincho_B1, Yuji_Syuku, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";
import ClickSpark from "@/components/ClickSpark";
import Cursor from "@/components/fx/Cursor";
import { PageTransitionProvider } from "@/components/fx/PageTransition";
import Preloader from "@/components/fx/Preloader";
import SmoothScroll from "@/components/providers/SmoothScroll";
import Contact from "@/components/site/Contact";
import Footer from "@/components/site/Footer";
import Nav from "@/components/site/Nav";
import { TooltipProvider } from "@/components/ui/tooltip";
import { profile } from "@/content";

// Japanese fonts ship as many unicode-range files; preloading would fetch far more than the page uses.
const dela = Dela_Gothic_One({ variable: "--font-dela", weight: "400", subsets: ["latin"] });
const yuji = Yuji_Syuku({ variable: "--font-yuji", weight: "400", preload: false });

const zen = Zen_Kaku_Gothic_New({
  variable: "--font-zen",
  weight: ["400", "500", "700"],
  subsets: ["latin"],
});

// The serif voice for accent words: a sharp mincho that sits well beside the heavy gothic display face.
const mincho = Shippori_Mincho_B1({
  variable: "--font-mincho",
  weight: ["700", "800"],
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  weight: ["400"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}. ${profile.roleDetail}.`,
  openGraph: {
    title: `${profile.name} | ${profile.role}`,
    description: profile.tagline,
    type: "website",
  },
};

export const viewport: Viewport = { themeColor: "#0e0d0c" };

// Runs before first paint so a returning visitor on the light theme never sees a dark flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${dela.variable} ${yuji.variable} ${zen.variable} ${mincho.variable} ${plexMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body id="top" className="min-h-full overflow-x-clip">
        <TooltipProvider>
          <SmoothScroll>
            <PageTransitionProvider>
              <Preloader />
              <Cursor />
              {/* Every click throws a small burst of red and orange sparks; both colours read on either theme. */}
              <ClickSpark sparkColor={["#e0303f", "#ff5a1f"]} sparkSize={11} sparkRadius={24} sparkCount={9} shape="streak">
                <Nav />
                <main>{children}</main>
                <Contact />
                <Footer />
              </ClickSpark>
            </PageTransitionProvider>
          </SmoothScroll>
        </TooltipProvider>
      </body>
    </html>
  );
}
