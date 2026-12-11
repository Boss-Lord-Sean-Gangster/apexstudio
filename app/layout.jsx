import { Inter_Tight, Instrument_Serif } from "next/font/google";
import "./globals.css";

const interTight = Inter_Tight({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-inter-tight", display: "swap" });
const instrumentSerif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-instrument-serif", display: "swap" });

export const metadata = {
  title: "Apex Studio — design and motion for performance brands",
  description: "Apex Studio is a design and motion studio for performance and lifestyle brands: websites, identity, motion and campaigns.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#EFEAE2",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${interTight.variable} ${instrumentSerif.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/driver-base.jpg" />
        <link rel="preload" as="image" href="/driver-helmet.jpg" />
      </head>
      <body className="is-loading" suppressHydrationWarning>{children}</body>
    </html>
  );
}
