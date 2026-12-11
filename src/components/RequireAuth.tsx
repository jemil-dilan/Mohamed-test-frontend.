"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import type { ReactNode } from "react";

import { useAuth } from "@/lib/auth";
import { PageLoader } from "./ui";

/**
 * Garde côté client : redirige vers /login?next=… si la session est absente
 * ou expirée. La sécurité réelle reste assurée par l'API (JWT + rôles).
 */
export function RequireAuth({
  children,
  adminOnly = false,
}: {
  children: ReactNode;
  adminOnly?: boolean;
}) {
  const { user, ready } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (ready && !user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, user, router, pathname]);

  if (!ready) {
    return <PageLoader label="Vérification de la session…" />;
  }

  if (!user) {
    return <PageLoader label="Redirection vers la connexion…" />;
  }

  if (adminOnly && user.role !== "ADMIN") {
    return (
      <div className="container narrow">
        <div className="panel access-denied">
          <span className="eyebrow">Accès restreint</span>
          <h1>Cette page est réservée aux administrateurs</h1>
          <p>
            Votre compte <strong>{user.email}</strong> possède le rôle {user.role}. Connectez-vous avec
            un compte ADMIN pour gérer le catalogue.
          </p>
          <Link href="/" className="btn btn-primary">
            Retour au catalogue
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
