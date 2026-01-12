import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Mama Signal Lab",
  description: "EMA55 + MACD + Pullback signals (paper-only). Vercel-ready."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
