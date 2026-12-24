# Champs des fiches lieu

## Étape 1 — Trouver le lieu (création)

- **Recherche Google** : `GET /lieux/place-search?q=…` (JWT, min. 3 caractères) — nom ou adresse libre (« domaine du château de Varengeville »).
- **Import URL** : `POST /lieux/place-from-url` `{ url }` — extrait `place_id`, `cid` ou texte depuis l’URL Google Maps (pas les liens raccourcis `goo.gl` / `maps.app`).
- **Saisie manuelle** : nom + adresse à l’étape 2 via autocomplétion OSM (`GET /address/suggest`).

Si un lieu Google est sélectionné, le POST/PUT peut inclure `latitude`, `longitude`, `google_place_id`, `google_maps_url`, `ville`, `code_postal` pour éviter un second géocodage.

## Étape 2 — Essentiel

| Champ | Type | Description |
|-------|------|-------------|
| `nom`, `adresse` | requis | Identité du lieu |
| `capacite_assis`, `capacite_debout`, `surface_m2` | entier | Capacités et surface |
| `email`, `site_web` | texte | Contact du lieu |
| `type` | `favori` \| `blacklist` | Recommandé / à éviter |
| `nom_gerant`, `telephone` | texte | Contact gérant |
| Contraintes rapides | tristate | `fumee_interdite`, `confetti_interdit`, `db_limite`, etc. |
| `commentaire` | texte | Note générale visible sur la fiche |

## Étape 3 — Détails prestataires (`details` JSON)

Structure par sections (voir `backend/src/schemas/lieuDetails.js`) :

- **general** — tarif indicatif, caution, horaires livraison
- **son** — prises, zones à sonoriser, limiteur, régie…
- **cuisine** — équipement traiteur
- **electricite** — tableau, puissance, prises
- **espaces** — salles, chapiteau, vestiaires…
- **materiel** — tables, chaises, mobilier
- **reglement** — assurance, dépôt de garantie

Les champs tristate acceptent `true`, `false` ou `null` (inconnu).

## Photos par catégorie

À l’upload (`POST /lieux/:id/photos`, multipart) : champ `category` parmi  
`general`, `tableau_electrique`, `cuisine`, `salle`, `exterieur`, `acces`.

## Affichage fiche publique

- Capacités, e-mail, site web en tête de fiche
- Bloc « Infos prestataires » si au moins une section `details` est renseignée
- Photos groupées par catégorie
