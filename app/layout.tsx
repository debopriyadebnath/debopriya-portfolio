import type { Metadata, Viewport } from "next";
import { Grand_Hotel, Mulish, Yeseva_One } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const display = Yeseva_One({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const script = Grand_Hotel({ weight: "400", subsets: ["latin"], variable: "--font-script" });
const body = Mulish({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Debopriya Debnath — Software Developer",
  description:
    "Portfolio of Debopriya Debnath: software projects, full-stack development, AI and creative experiments.",
};

export const viewport: Viewport = { themeColor: "#4a0c2b" };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${script.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
