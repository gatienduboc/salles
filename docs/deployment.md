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

Un merge sur `main` déploie d'abord le staging (`salle-dev` sur apps-dev), vérifie que l'accueil et `/api/health` répondent, puis seulement ensuite la production sur apps-perso. Si le staging casse, la prod ne bouge pas.

Le workflow `deploy.yml` se connecte en SSH, met à jour le clone, puis reconstruit les images. `GIT_SHA` inscrit le commit dans les images.

- Les migrations s'exécutent au démarrage du backend. Faire un dump avant une version qui en ajoute, ou avant un changement de MariaDB.
- Contrôles : `docker compose ps`, l'accueil et `/health` sur l'API.
- Pas de réseau Traefik local : `edge-prod` route vers les ports 8088 (web) et 8089 (API).
- Ne jamais `docker compose down -v`. Les volumes `./data/mariadb` et `./data/uploads` restent en place.

## Sauvegardes

- `./data/mariadb` — base MariaDB
- `./data/uploads` — photos des lieux
