import { Router } from 'express';
import { db } from '../db/knex.js';
import { body, query, validationResult } from 'express-validator';
import { authenticateJWT, optionalAuthenticateJWT } from '../middleware/auth.js';
import { getRatingAggregates, attachRatings, upsertLieuRating } from '../services/ratings.js';
import {
  lieuCreateRules,
  lieuUpdateRules,
  validateLieu,
} from '../middleware/lieuValidation.js';
import { geocodeLieuIfNeeded, searchAddressSuggestions } from '../services/geocoding.js';
import { searchPlaces, resolvePlaceFromGoogleUrl } from '../services/googleGeocoding.js';
import {
  pickLieuBody,
  pickGeoPrefill,
  hasGeoPrefill,
  formatLieu,
  listLieux,
  listLieuxForMap,
  listLieuxAuteurs,
  fetchLieuById,
} from '../services/lieux.js';
import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/index.js';

const router = Router();

async function getLieuWithPhotos(id, userId = null) {
  const row = await fetchLieuById(id);
  if (!row) return null;
  const photos = await db('photos').where({ lieu_id: id });
  const lieu = formatLieu(row, photos);
  const ratingMap = await getRatingAggregates(db, [Number(id)], userId);
  return attachRatings([lieu], ratingMap)[0];
}

async function enrichListResult(result, userId) {
  const ids = result.data.map((l) => l.id);
  const ratingMap = await getRatingAggregates(db, ids, userId);
  return { ...result, data: attachRatings(result.data, ratingMap) };
}

router.get(
  '/address/suggest',
  query('q').trim().isLength({ min: 3, max: 200 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const result = await searchAddressSuggestions(req.query.q, req.geocodeOptions);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

router.get('/lieux', optionalAuthenticateJWT, async (req, res, next) => {
  try {
    let profileUser = null;
    if (req.user?.id) {
      profileUser = await db('users').where({ id: req.user.id }).first();
    }
    const result = await listLieux(db, req.query, profileUser);
    res.json(await enrichListResult(result, req.user?.id));
  } catch (err) {
    next(err);
  }
});

router.get('/lieux/map', optionalAuthenticateJWT, async (req, res, next) => {
  try {
    let profileUser = null;
    if (req.user?.id) {
      profileUser = await db('users').where({ id: req.user.id }).first();
    }
    const result = await listLieuxForMap(db, req.query, profileUser);
    res.json(await enrichListResult(result, req.user?.id));
  } catch (err) {
    next(err);
  }
});

router.get(
  '/lieux/place-search',
  authenticateJWT,
  query('q').trim().isLength({ min: 3, max: 200 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const result = await searchPlaces(req.query.q, req.geocodeOptions);
      if (result.error && !result.suggestions?.length) {
        return res.status(400).json({ error: result.error, suggestions: [] });
      }
      res.json({ suggestions: result.suggestions, error: result.error || null });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/lieux/place-from-url',
  authenticateJWT,
  body('url').trim().isLength({ min: 10, max: 2000 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const result = await resolvePlaceFromGoogleUrl(req.body.url, req.geocodeOptions);
      if (result.error) {
        return res.status(400).json({ error: result.error });
      }
      res.json({ place: result.place });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/lieux/auteurs', async (req, res, next) => {
  try {
    const result = await listLieuxAuteurs(db, req.query);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.put(
  '/lieux/:id/rating',
  authenticateJWT,
  body('stars').isInt({ min: 0, max: 10 }),
  async (req, res, next) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const lieuId = parseInt(req.params.id, 10);
      const lieu = await db('lieux').where({ id: lieuId }).first();
      if (!lieu) return res.status(404).json({ error: 'Lieu introuvable' });

      const rating = await upsertLieuRating(db, lieuId, req.user.id, req.body.stars);
      res.json({ rating });
    } catch (err) {
      next(err);
    }
  }
);

router.get('/lieux/:id', optionalAuthenticateJWT, async (req, res, next) => {
  try {
    const lieu = await getLieuWithPhotos(req.params.id, req.user?.id);
    if (!lieu) return res.status(404).json({ error: 'Lieu introuvable' });
    res.json(lieu);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/lieux',
  authenticateJWT,
  lieuCreateRules,
  validateLieu,
  async (req, res, next) => {
    try {
      const data = { ...pickLieuBody(req.body), ...pickGeoPrefill(req.body) };
      data.auteur_id = req.user.id;
      if (!data.type) data.type = 'blacklist';

      const [id] = await db('lieux').insert(data);
      if (!hasGeoPrefill(req.body)) {
        await geocodeLieuIfNeeded(db, id, data.adresse, null, req.geocodeOptions);
      }

      const lieu = await getLieuWithPhotos(id);
      res.status(201).json(lieu);
    } catch (err) {
      next(err);
    }
  }
);

router.put(
  '/lieux/:id',
  authenticateJWT,
  lieuUpdateRules,
  validateLieu,
  async (req, res, next) => {
    try {
      const existing = await db('lieux').where({ id: req.params.id }).first();
      if (!existing) return res.status(404).json({ error: 'Lieu introuvable' });

      const data = { ...pickLieuBody(req.body), ...pickGeoPrefill(req.body) };
      if (Object.keys(data).length === 0) {
        return res.status(400).json({ error: 'Aucun champ à mettre à jour' });
      }

      await db('lieux')
        .where({ id: req.params.id })
        .update({ ...data, updated_at: db.fn.now() });

      const adresse = data.adresse ?? existing.adresse;
      const adresseChanged = data.adresse != null && data.adresse !== existing.adresse;
      if (!hasGeoPrefill(req.body) && adresseChanged) {
        await geocodeLieuIfNeeded(
          db,
          req.params.id,
          adresse,
          existing.adresse,
          req.geocodeOptions
        );
      }

      const lieu = await getLieuWithPhotos(req.params.id);
      res.json(lieu);
    } catch (err) {
      next(err);
    }
  }
);

router.delete('/lieux/:id', authenticateJWT, async (req, res, next) => {
  try {
    const existing = await db('lieux').where({ id: req.params.id }).first();
    if (!existing) return res.status(404).json({ error: 'Lieu introuvable' });

    const photos = await db('photos').where({ lieu_id: req.params.id });
    await db('lieux').where({ id: req.params.id }).del();

    for (const photo of photos) {
      try {
        await fs.unlink(path.join(config.uploadDir, photo.filename));
      } catch {
        /* fichier déjà absent */
      }
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.post('/lieux/:id/geocode', authenticateJWT, async (req, res, next) => {
  try {
    const existing = await db('lieux').where({ id: req.params.id }).first();
    if (!existing) return res.status(404).json({ error: 'Lieu introuvable' });

    await geocodeLieuIfNeeded(db, req.params.id, existing.adresse, null, req.geocodeOptions);
    const lieu = await getLieuWithPhotos(req.params.id);
    res.json(lieu);
  } catch (err) {
    next(err);
  }
});

export default router;
