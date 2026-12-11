import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import { AppHeader } from "@/components/AppHeader";
import { AuthProvider } from "@/lib/auth";
import { CartProvider } from "@/lib/cart";
import { API_URL } from "@/lib/api";

export const metadata: Metadata = {
  title: {
    default: "Comptoir — Catalogue et commandes",
    template: "%s · Comptoir",
  },
  description:
    "Catalogue de produits, panier et suivi des commandes. Démonstration technique Spring Boot et Next.js.",
};

export const viewport: Viewport = {
  themeColor: "#f7f4ee",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <AuthProvider>
          <CartProvider>
            <a className="skip-link" href="#main">
              Aller au contenu
            </a>
            <AppHeader />
            <main id="main" className="site-main">
              {children}
            </main>
            <footer className="site-footer">
              <div className="container footer-inner">
                <p>
                  <strong>comptoir.</strong> Démonstration technique — Spring Boot 3, PostgreSQL et
                  Next.js.
                </p>
                <div className="footer-links">
                  <a href={`${API_URL}/swagger-ui.html`} target="_blank" rel="noreferrer">
                    Documentation API
                  </a>
                  <a href={`${API_URL}/actuator/health`} target="_blank" rel="noreferrer">
                    État du service
                  </a>
                </div>
              </div>
            </footer>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
