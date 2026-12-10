import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { PortalProvider } from "@/components/portal-provider";

const inter = localFont({
  src: "./fonts/inter.woff2",
  variable: "--font-inter",
  weight: "400 700",
  display: "swap",
});

const fortyTwoDotSans = localFont({
  src: "./fonts/42dot-sans.woff2",
  variable: "--font-42dot-sans",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Megaworld Residences | Property Discovery Portal",
  description:
    "Discover thoughtfully designed residences within vibrant Megaworld townships built for the way you live, work, and play.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${fortyTwoDotSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f6f6f3] text-[#172033]">
        <PortalProvider>{children}</PortalProvider>
      </body>
    </html>
  );
}
