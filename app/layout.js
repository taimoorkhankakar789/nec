import { Fraunces, Figtree } from "next/font/google";
import "./globals.css";
import { clinic } from "../lib/clinic.js";

const display = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const body = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  title: `${clinic.name}`,
  description: `${clinic.name}: checkups, vaccinations, lab tests and everyday illness care for the whole family.`,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
