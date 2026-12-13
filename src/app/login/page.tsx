"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Alert, PageLoader } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

function safeNextPath(value: string | null): string {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/";
  return value;
}

function LoginView() {
  const router = useRouter();
  const params = useSearchParams();
  const { signIn, user, ready } = useAuth();

  const next = safeNextPath(params.get("next"));
  const expired = params.get("expired") === "1";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace(next);
  }, [ready, user, router, next]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await signIn(email.trim(), password);
      router.replace(next);
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : "La connexion a échoué. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-shell">
      <div className="auth-card">
        <span className="eyebrow">Connexion</span>
        <h1>Bon retour.</h1>
        <p className="auth-sub">
          Connectez-vous pour retrouver votre panier et suivre l&apos;état de vos commandes.
        </p>

        {expired && !error && (
          <Alert tone="info">Votre session a expiré. Merci de vous reconnecter.</Alert>
        )}
        {error && <Alert>{error}</Alert>}

        <form className="form-stack" onSubmit={onSubmit} noValidate>
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              autoComplete="email"
              placeholder="vous@exemple.fr"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Votre mot de passe"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Connexion…" : "Se connecter"}
          </button>
        </form>

        <div className="auth-switch">
          <span>Pas encore de compte ?</span>
          <Link href="/register" className="btn-link">
            Créer un compte
          </Link>
        </div>

        <div className="demo-box">
          <strong>Compte administrateur de démonstration</strong>
          <br />
          <code>admin@shop.test</code> · <code>Admin123!</code>
          <br />
          Les nouveaux comptes créés ont le rôle <strong>USER</strong>.
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<PageLoader label="Chargement de la page de connexion…" />}>
      <LoginView />
    </Suspense>
  );
}
