import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PortalProvider } from "@/components/portal-provider";

const jakarta = localFont({
  src: "./fonts/plus-jakarta-sans.woff2",
  variable: "--font-jakarta",
  weight: "400 700",
  display: "swap",
});

const cormorant = localFont({
  src: [
    {
      path: "./fonts/cormorant-garamond.woff2",
      weight: "400 700",
      style: "normal",
    },
    {
      path: "./fonts/cormorant-garamond-italic.woff2",
      weight: "400 700",
      style: "italic",
    },
  ],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Megaworld Residences | Architectural Living & Private Estates",
  description:
    "Curated urban residences within master-planned Megaworld townships crafted for elevated living.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${cormorant.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#fdfbf7] text-[#151b26] selection:bg-[#b5945b]/20 selection:text-[#151b26]">
        <div aria-hidden="true" className="film-grain-overlay" />
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
