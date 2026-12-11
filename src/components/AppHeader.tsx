"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/lib/auth";
import { useCart } from "@/lib/cart";
import { CartIcon } from "./icons";

const NAV_LINKS = [
  { href: "/", label: "Catalogue" },
  { href: "/orders", label: "Mes commandes", authenticated: true },
];

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, ready, signOut } = useAuth();
  const { count, ready: cartReady } = useCart();

  const handleSignOut = () => {
    signOut();
    router.push("/");
  };

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="wordmark" aria-label="Comptoir, retour au catalogue">
          <span className="wordmark-mark" aria-hidden="true" />
          <span>
            comptoir<span className="wordmark-dot">.</span>
          </span>
        </Link>

        <nav className="main-nav" aria-label="Navigation principale">
          {NAV_LINKS.filter((link) => !link.authenticated || user).map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`nav-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          {user?.role === "ADMIN" && (
            <Link
              href="/admin/products"
              className={`nav-link${pathname.startsWith("/admin") ? " is-active" : ""}`}
              aria-current={pathname.startsWith("/admin") ? "page" : undefined}
            >
              Administration
            </Link>
          )}
        </nav>

        <div className="header-actions">
          <Link href="/cart" className="cart-link" aria-label={`Panier, ${count} article(s)`}>
            <CartIcon />
            <span className="cart-label">Panier</span>
            {cartReady && count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {ready && user ? (
            <div className="account">
              <span className="account-email" title={user.email}>
                {user.email}
              </span>
              <button type="button" className="btn btn-ghost btn-sm" onClick={handleSignOut}>
                Déconnexion
              </button>
            </div>
          ) : ready ? (
            <div className="account">
              <Link href="/login" className="btn btn-ghost btn-sm">
                Connexion
              </Link>
              <Link href="/register" className="btn btn-primary btn-sm">
                Créer un compte
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
