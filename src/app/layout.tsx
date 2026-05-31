import { Inter } from "next/font/google";
import "./globals.css";
import { SettingsProvider } from "@/contexts/SettingsContext";
import { CRMProvider } from "@/contexts/CRMContext";
import { MarketplaceProvider } from "@/contexts/MarketplaceContext";
import { BillingProvider } from "@/contexts/BillingContext";
import { CommandPalette } from "@/components/ui/CommandPalette";

const inter = Inter({
  subsets: ["latin"],
});

export const metadata = {
  title: "Corporate SaaS",
  description: "Premium Lead Gen & CRM platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full antialiased">
      <body className={`${inter.className} min-h-full flex flex-col`}>
        <SettingsProvider>
          <BillingProvider>
            <CRMProvider>
              <MarketplaceProvider>
                <CommandPalette />
                {children}
              </MarketplaceProvider>
            </CRMProvider>
          </BillingProvider>
        </SettingsProvider>
      </body>
    </html>
  );
}
