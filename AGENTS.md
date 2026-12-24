# AGENTS.md — Salles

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
