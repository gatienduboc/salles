# Déploiement (production)

## Dev vs prod

| | Développement | Production |
|---|---------------|------------|
| Fichier Compose | `docker-compose.dev.yml` | `docker-compose.yml` |
| Commande | `make dev-up` | voir ci-dessous |
| Code | Volumes → hot reload | Copié dans l’image au **build** |
| Frontend | Vite `:5173` | Nginx + fichiers statiques |
| Backend | `npm run dev` (`--watch`) | `node src/index.js` |
| Exposition | Ports locaux 5173, 3000 | `edge-prod` (HTTPS) → ports 8088 et 8089 |
| API côté navigateur | `http://localhost:3000` ou proxy `/api` | `https://${DOMAIN}/api` |

## Déployer la production

https://salle.gatien-duboc.fr tourne sur la VM `apps-perso`, dans `/opt/salle` : un clone de ce dépôt sur `main`, plus un `.env` hors git. **Ne rien modifier directement sur le serveur** : une mise à jour écraserait le changement.

Le serveur n'a pas de clé pour lire ce dépôt privé : `git pull` y échoue. Le code arrive donc par un bundle, depuis un clone à jour sur le poste.

```bash
# Sur le poste
git fetch origin && git bundle create salle.bundle origin/main
scp salle.bundle apps-perso:/tmp/

# Sur apps-perso
cd /opt/salle
git status --short        # doit être vide
git fetch /tmp/salle.bundle refs/remotes/origin/main:refs/remotes/origin/main
git merge --ff-only origin/main
GIT_SHA=$(git rev-parse HEAD) docker compose up -d --build
```

- `GIT_SHA` inscrit le commit dans les images : le contrôle nocturne d'ops-mcp compare ce commit à `main`.
- Les migrations s'exécutent au démarrage du backend. Faire un dump avant une version qui en ajoute, ou avant un changement de MariaDB.
- Contrôles : `docker compose ps`, l'accueil et `/api/health`.
- Pas de réseau Traefik local : `edge-prod` route vers les ports 8088 (web) et 8089 (API).

## Sauvegardes

- `./data/mariadb` — base MariaDB
- `./data/uploads` — photos des lieux
