# Développement

Le serveur de dev public est déjà en ligne : `https://salle-dev.gatien-duboc.fr` (Vite + `node --watch` sur apps-dev `10.20.0.33:8084`), groupe Pocket ID `edge-dev`. `https://salle.gatien-duboc.fr` est le nginx de prod sur apps-perso. Pour un essai sans compte, servir un build (`vite build` + nginx). Détail : [AGENTS.md](../AGENTS.md).

## Stack Docker locale

`docker-compose.dev.yml` monte le code et lance Vite. Ses labels Traefik publient l'hôte `${DOMAIN}` **sans** `dev-forward-auth`. `.env.example` pose `DOMAIN=salle.gatien-duboc.fr`. Ce compose ne sert pas `salle-dev`, et il ne doit pas être accroché à un edge public. Ne pas copier cet exemple tel quel pour une URL publique. Ne pas mettre `salle.gatien-duboc.fr` ni `salle-dev.gatien-duboc.fr` dans `DOMAIN`.

```bash
# Uniquement hors Traefik public. Choisir un DOMAIN qui n'est pas une URL publique.
cp .env.example .env
make dev-up
# ou : docker compose -f docker-compose.dev.yml up -d
```

| URL | Service |
|-----|---------|
| l'hôte de `${DOMAIN}`, s'il n'est pas public | Frontend Vite de ce compose, sans porte Pocket ID |
| localhost:3307 | MariaDB (accès direct optionnel) |

Logs en direct : `make dev-logs`

Arrêt : `make dev-down`

### Première fois / après pull

```bash
make dev-up
docker compose -f docker-compose.dev.yml exec backend npx knex migrate:latest
docker compose -f docker-compose.dev.yml exec backend npx knex seed:run
```

Si le profil renvoie une erreur du type `Unknown column 'city_latitude'`, la migration `010_user_city_geocode` n’a pas été appliquée : relancer `knex migrate:latest` ci-dessus.

Compte démo : `demo@salles.local` / `password123`

### Administration

- Email admin (`.env` `ADMIN_EMAIL`, défaut `gatien.duboc@gmail.com`) : promu via migration `004_promote_admin`
- Mot de passe admin par défaut : `ADMIN_DEFAULT_PASSWORD` (défaut `password123`) — réinitialiser avec `make seed-admin-password` ou `npm run seed:admin-password` dans `backend/`
- **Mon compte** (connecté) : `/compte` — profil (pseudo), mot de passe, lien vers mes fiches
- Interface : `/admin` (tableau de bord, utilisateurs, salles avec actions en masse)
- Édition **unitaire** d’une fiche : tout utilisateur connecté (inchangé)
- Éditions **en masse** : admin uniquement (`PATCH/DELETE /admin/lieux/bulk`, `POST /admin/geocode/bulk`)

### Jeu de données Alsace / Est (notes terrain)

```bash
# Sans effacer la BDD (ajoute ~26 fiches si absentes)
make seed-est
# ou en Docker :
docker compose -f docker-compose.dev.yml exec backend npm run seed:est

# Géocoder les adresses (Nominatim, ~30 s pour 26 lieux)
make geocode-est
```

Un seul lieu est en **favori** (Bollwiller, retour juin 2024) ; le reste est en **à éviter**. Corriger noms/adresses dans `backend/seeds/003_lieux_est.js` si besoin. Les imports réels (DJ, etc.) se font via l’interface ou l’API — pas de seed dédié.

### Volumes

| Volume | Rôle |
|--------|------|
| `./backend` → `/app` | Sources API, rechargement auto |
| `./frontend` → `/app` | Sources Vue, HMR |
| `backend_node_modules` | `node_modules` isolés (évite conflits hôte/Linux) |
| `frontend_node_modules` | idem |
| `./data/mariadb` | Données BDD persistantes |
| `./data/uploads` | Photos |

Modifier un fichier `.vue` ou `.js` → sauvegarde → le navigateur ou l’API se mettent à jour sans rebuild.

### Alternative : npm sur la machine hôte

Si vous préférez ne pas dockeriser Node :

```bash
make db
cd backend && npm run dev
cd frontend && npm run dev
```

Même `.env` avec `DB_HOST=127.0.0.1` et `DB_PORT=3307`.

## Tests

```bash
make test
```

## Passer en production

L'URL publique `https://salle.gatien-duboc.fr` est le nginx d'apps-perso. Ne pas la produire avec `make prod-up`. [deployment.md](deployment.md) décrit l'ancien passage local (build + Traefik) : ce n'est pas le déploiement public.
