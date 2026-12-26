# Salles

Répertoire collaboratif de **lieux de réception** — fiches **recommandées** ou **à éviter**, avec carte et filtres.

## Où ça tourne

- **https://salle-dev.gatien-duboc.fr** — Vite et `node --watch` sur apps-dev, groupe Pocket ID `edge-dev` seulement. Voir [AGENTS.md](AGENTS.md).
- **https://salle.gatien-duboc.fr** — production nginx sur apps-perso. Ne pas y lancer `npm run dev`.

`make dev-up` lance `docker-compose.dev.yml`, qui publie Vite sur `${DOMAIN}` sans forward-auth. `.env.example` pose `DOMAIN=salle.gatien-duboc.fr`. Ne pas lancer cette stack sur un Traefik public, et ne pas y mettre `salle.gatien-duboc.fr` ni `salle-dev.gatien-duboc.fr`. Le serveur de dev public est le file provider d'edge-dev, pas ce compose.

Compte démo : `demo@salles.local` / `password123`

Voir [docs/development.md](docs/development.md) et [docs/deployment.md](docs/deployment.md). Un merge sur `main` déploie le staging, puis la prod sur apps-perso si le staging répond. `make prod-up` n'est pas le déploiement de l'URL publique.

## Tests

```bash
make test
```

## Documentation

[docs/](docs/)
