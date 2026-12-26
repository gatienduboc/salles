# AGENTS.md — Salles

## Git, CI, déploiement
- Répondre en français. Branche → PR → merge. Ne pas travailler sur `main`.
- **CI** (`.github/workflows/ci.yml`) : tests API, tests web, build des images. **gitleaks** à part.
- Merge sur `main` → **staging** `salle-dev` sur apps-dev, smoke sur la VM (`127.0.0.1:8084`), puis **prod** sur apps-perso seulement si le staging répond. Si le staging casse, la prod ne bouge pas.
- Preview : push `preview/**` ou lancement manuel de `deploy-dev.yml`. Un seul staging : le dernier déploiement gagne.
- Automerge : patchs d'image de même série, et patchs/minors npm. Les majeures restent manuelles, après CI et test staging.
- Dependabot : correctifs de sécurité npm seulement (`backend/`, `frontend/`), une PR groupée par dossier. Pas de montées de version ordinaires.
- Prod : VM **apps-perso** (`/opt/salle`), pas apps-clients. Ne jamais `docker compose down -v`.

## Serveur de dev public

Le serveur de dev n'est pas exposé sans le groupe Pocket ID `edge-dev`.

| | URL | Processus | Porte |
|---|---|---|---|
| Dev | `https://salle-dev.gatien-duboc.fr` | Vite (`npm run dev`) et API `node --watch`, VM `apps-dev` `10.20.0.33:8084` | middleware `dev-forward-auth` |
| Prod | `https://salle.gatien-duboc.fr` | nginx + `node src/index.js` (sans `--watch`), `apps-perso` | aucune : ce n'est pas le serveur de dev |

Le routeur HTTP ne fait que la redirection vers HTTPS.

- Ne pas retirer `dev-forward-auth` sans remettre l'allowlist dans le même geste (`DEV_AUTH=off` et `DEV_ALLOWLIST=on` sur edge-dev, puis `edge-home-ips.service`). Les deux à off n'est pas un état valide. Si Pocket ID est arrêté, laisser l'auth allumée : la requête prend 503 et n'atteint pas Vite.
- Pas d'inscription publique. Un testeur se crée dans l'UI Pocket ID, puis entre dans le groupe `edge-dev`.
- Pour faire essayer sans compte : `vite build` + nginx, pas `npm run dev`. `edge-dev-open.sh` ouvre les URL de dev pour une durée limitée ; ce n'est pas la procédure habituelle.
- Ne pas poser les labels Traefik de `docker-compose.dev.yml` sur un edge public. Ils publient Vite sur `${DOMAIN}` sans forward-auth. Ne pas mettre `DOMAIN=salle.gatien-duboc.fr` pour cette stack. Le chemin réel est le file provider d'edge-dev, pas le provider Docker.

Inventaire des edges : runbook `docs/runbooks/aucun-serveur-dev-public.md` dans `c01-infra`.
