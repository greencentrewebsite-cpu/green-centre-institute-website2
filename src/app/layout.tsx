import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteNavigation } from "@/components/site-navigation";
import "./globals.css";

export const metadata: Metadata = {
  title: "Green Centre Institute of Natural Medicine",
  description: "Official website of the Green Centre Institute of Natural Medicine.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteNavigation />
        <main className="site-main">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
