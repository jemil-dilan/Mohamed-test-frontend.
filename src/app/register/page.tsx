"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import { Alert } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function RegisterPage() {
  const router = useRouter();
  const { signUp, user, ready } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ready && user) router.replace("/");
  }, [ready, user, router]);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFieldErrors({});
    setError(null);

    if (password !== confirmation) {
      setFieldErrors({ confirmation: "Les deux mots de passe ne correspondent pas." });
      return;
    }

    setSubmitting(true);
    try {
      await signUp(email.trim(), password);
      router.replace("/");
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message);
        if (err.fieldErrors) setFieldErrors(err.fieldErrors);
      } else {
        setError("La création du compte a échoué. Réessayez.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container auth-shell">
      <div className="auth-card">
        <span className="eyebrow">Inscription</span>
        <h1>Créer un compte.</h1>
        <p className="auth-sub">
          Quelques secondes suffisent. Vous pourrez commander immédiatement après l&apos;inscription.
        </p>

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
              aria-invalid={Boolean(fieldErrors.email)}
              required
            />
            {fieldErrors.email && <small className="field-error">{fieldErrors.email}</small>}
          </label>
          <label className="field">
            <span>Mot de passe</span>
            <input
              type="password"
              name="password"
              autoComplete="new-password"
              placeholder="8 caractères minimum"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-invalid={Boolean(fieldErrors.password)}
              required
            />
            {fieldErrors.password ? (
              <small className="field-error">{fieldErrors.password}</small>
            ) : (
              <small className="field-hint">Entre 8 et 72 caractères.</small>
            )}
          </label>
          <label className="field">
            <span>Confirmer le mot de passe</span>
            <input
              type="password"
              name="confirmation"
              autoComplete="new-password"
              placeholder="Répétez le mot de passe"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              aria-invalid={Boolean(fieldErrors.confirmation)}
              required
            />
            {fieldErrors.confirmation && (
              <small className="field-error">{fieldErrors.confirmation}</small>
            )}
          </label>
          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Création…" : "Créer mon compte"}
          </button>
        </form>

        <div className="auth-switch">
          <span>Vous avez déjà un compte ?</span>
          <Link href="/login" className="btn-link">
            Se connecter
          </Link>
        </div>
      </div>
    </div>
  );
}
