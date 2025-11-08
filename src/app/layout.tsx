import type { Metadata } from "next";
import { Providers } from "./providers";
import "@/styles/globals.scss";

export const metadata: Metadata = {
  title: "Chic & Shop Qatar",
  description: "Luxury fashion e-commerce platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
