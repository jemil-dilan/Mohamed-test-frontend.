import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container narrow">
      <div className="panel access-denied">
        <span className="eyebrow">Erreur 404</span>
        <h1>Cette page n&apos;existe pas.</h1>
        <p>
          Le lien est peut-être obsolète. Le catalogue et vos commandes restent accessibles depuis le
          menu.
        </p>
        <Link href="/" className="btn btn-primary">
          Retour au catalogue
        </Link>
      </div>
    </div>
  );
}
