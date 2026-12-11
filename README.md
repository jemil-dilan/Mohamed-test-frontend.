# jemil-test-frontend

Interface de gestion de commandes — test technique **Next.js (App Router) / TypeScript**.

Catalogue paginé avec recherche et filtres de prix, panier persistant, validation de commande,
page « Mes commandes » avec annulation, et administration du catalogue réservée au rôle `ADMIN`.

## Sommaire

- [Stack](#stack)
- [Démarrage](#démarrage)
- [Variables d'environnement](#variables-denvironnement)
- [Parcours utilisateur](#parcours-utilisateur)
- [Organisation du code](#organisation-du-code)
- [Choix techniques](#choix-techniques)
- [Tests](#tests)
- [Ce qui n'est pas terminé / pistes](#ce-quinest-pas-terminé--pistes)
- [Déploiement](#déploiement)

## Stack

| Élément | Version |
| --- | --- |
| Next.js | 16 (App Router, Turbopack) |
| React | 19 |
| TypeScript | 5.9 (strict) |
| Styles | CSS pur + design tokens (aucune dépendance UI) |
| Tests | Vitest |

L'API attendue est le dépôt **jemil-test-backend** (Spring Boot). Les deux dépôts sont
indépendants et communiquent uniquement par HTTP.

## Démarrage

Prérequis : Node.js 20.9+ et l'API démarrée sur `http://localhost:8080` (ou l'URL de votre choix).

```bash
npm install
cp .env.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:8080
npm run dev
```

L'application est disponible sur http://localhost:3000.

Pour une exécution « production » locale :

```bash
npm run build
npm start
```

> Si le port 3000 est déjà utilisé : `npm run dev -- -p 3001`, en pensant à ajouter l'origine
> correspondante dans `CORS_ALLOWED_ORIGINS` côté API.

## Variables d'environnement

Une seule variable, publique par nature (elle est intégrée au bundle à la compilation) :

| Variable | Exemple | Rôle |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080` | URL de base de l'API Spring Boot |

Voir [`.env.example`](.env.example). Aucun secret n'est stocké côté front.

## Parcours utilisateur

| Route | Accès | Contenu |
| --- | --- | --- |
| `/` | public | Catalogue paginé (12 par page), recherche par nom, filtres prix min/max, ajout au panier |
| `/login` | public | Connexion, message si la session a expiré, identifiants de démo |
| `/register` | public | Inscription (USER), confirmation du mot de passe |
| `/cart` | public (commande après connexion) | Panier persistant, quantités bornées au stock, récapitulatif, validation |
| `/orders` | connecté | Historique paginé, statut, détail, annulation + remise en stock |
| `/admin/products` | ADMIN | Création, modification, suppression, recherche |
| — | — | Page 404 personnalisée |

Comportements transverses :

- **États de chargement** : squelettes pour le catalogue, spinners pour les autres pages.
- **Erreurs visibles** : bandeaux d'alerte avec le message de l'API (ex. stock insuffisant) et
  erreurs de champ sous les formulaires.
- **Expiration du jeton** : l'API répond `401`, le client nettoie la session et redirige vers
  `/login?expired=1`, en conservant la page demandée via `?next=`.
- **Panier** : stocké dans `localStorage`, survit au rafraîchissement, quantités plafonnées par le
  stock connu ; le serveur reste l'autorité finale au moment de la commande.

## Organisation du code

```
src
├── app
│   ├── layout.tsx            # providers, header, footer, métadonnées
│   ├── page.tsx              # catalogue
│   ├── login/ register/      # authentification
│   ├── cart/                 # panier + validation
│   ├── orders/               # historique et annulation
│   ├── admin/products/       # CRUD produit (ADMIN)
│   ├── globals.css           # design system (tokens, composants utilitaires)
│   └── icon.svg              # favicon
├── components                # header, carte produit, pagination, alertes, garde d'accès…
└── lib
    ├── api.ts                # client fetch typé + ApiError + 401 global
    ├── auth.tsx              # contexte de session (localStorage + JWT)
    ├── cart.tsx              # contexte panier persistant
    ├── cart-utils.ts         # logique panier pure (testée)
    ├── format.ts             # prix, dates, statuts, monogrammes
    └── types.ts              # contrats partagés avec l'API
```

## Choix techniques

- **App Router + composants clients** : l'application est très interactive (recherche, panier,
  redirections liées au jeton) ; les pages sont donc des composants clients qui interrogent l'API
  avec un client `fetch` centralisé. Le rendu statique reste possible et le build est entièrement
  statique.
- **Aucune bibliothèque UI** : un fichier `globals.css` avec variables CSS (couleurs, rayons,
  ombres, typographie), classes de composants et breakpoints. Objectif : un rendu soigné sans
  dette de dépendances, facile à expliquer en débrief.
- **Client API typé** : une fonction `apiFetch` unique gère l'en-tête `Authorization`, la
  sérialisation, le parsing des erreurs (format `{ message, fieldErrors }` de l'API) et l'événement
  global `auth:expired` sur `401`.
- **Session** : JWT + email/rôle dans `localStorage`; l'expiration est vérifiée localement au
  chargement (`exp`) en plus du `401` serveur. La garde `RequireAuth` protège côté client, mais la
  sécurité réelle est côté API.
- **Panier** : contexte React + `localStorage`, logique pure isolée dans `cart-utils.ts` (fusion de
  lignes, plafonnement au stock, arrondi monétaire) → testable sans navigateur.
- **Accessibilité** : labels associés, `aria-live` sur les messages, focus visibles, lien
  d'évitement, contrastes vérifiés, `prefers-reduced-motion` respecté.
- **Responsive** : grilles fluides et header adaptatif (vérifié à 390 px et 1440 px).

## Tests

```bash
npm test          # Vitest : 9 tests sur la logique du panier
npm run typecheck # TypeScript strict, aucune erreur
```

Les tests couvrent l'ajout/fusion de lignes, le plafonnement au stock, la suppression, les totaux
arrondis et la limite de 99 unités.

## Ce qui n'est pas terminé / pistes

- Pas de tests de composants (React Testing Library) : seuls les utilitaires purs sont testés.
- Pas de gestion d'images produit (hors périmètre du sujet) : monogramme coloré généré.
- La page admin n'affiche pas la liste de toutes les commandes (l'API l'expose via
  `GET /api/orders?all=true`, réservé ADMIN).
- Pas de SSR des données ni de cache Next : chaque page charge ses données côté client.
- Pas de déploiement en ligne pour l'instant (voir ci-dessous).

## Déploiement

- **Vercel** (recommandé pour le front) : importer le dépôt, définir
  `NEXT_PUBLIC_API_URL` avec l'URL publique de l'API, déployer.
- **Docker** : `docker build --build-arg NEXT_PUBLIC_API_URL=https://api.exemple.com -t orders-web .`
  puis `docker run -p 3000:3000 orders-web` (image `standalone`, utilisateur non root).
- Penser à ajouter l'origine du front déployé dans `CORS_ALLOWED_ORIGINS` côté API.

## Auteur

Projet réalisé par **Jemil** dans le cadre d'un test technique — décembre 2026.
