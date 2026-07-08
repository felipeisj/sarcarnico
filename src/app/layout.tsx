import type { Metadata } from "next";
import "./globals.css";
import WhatsAppWidget from "../components/WhatsAppWidget";
import { WHATSAPP_NUMBER, STORE_ADDRESS } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Sarcárnico | Catálogo de Carnes al Mejor Precio",
  description: "Stock fresco de carnes y cortes a precio bajo, renovado constantemente. Revisa el catálogo en tiempo real y coordina tu pedido por WhatsApp antes de que se agote.",
  keywords: ["carnes", "carnicería", "cortes de vacuno", "cerdo", "pollo", "catálogo de productos", "sarcarnico"],
  authors: [{ name: "Sarcárnico" }],
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="scroll-smooth">
      <body className="min-h-screen bg-[#121013] text-[#f6f3f1] antialiased selection:bg-[#D8342A] selection:text-white flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Store",
              "name": "Sarcárnico",
              "image": "https://sarcarnico.cl/logo.png",
              "@id": "https://sarcarnico.cl",
              "url": "https://sarcarnico.cl",
              "telephone": `+${WHATSAPP_NUMBER}`,
              "priceRange": "$",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": STORE_ADDRESS,
                "addressCountry": "CL"
              },
              "sameAs": [
                `https://wa.me/${WHATSAPP_NUMBER}`
              ]
            })
          }}
        />
        {children}
        <WhatsAppWidget />
      </body>
    </html>
  );
}
