import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sponsorship Management Platform",
  description: "Connect clubs with sponsors for successful partnerships",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
