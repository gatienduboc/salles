import { body, validationResult } from 'express-validator';
import { parseLieuDetails } from '../schemas/lieuDetails.js';

const nullableBool = (field) =>
  body(field)
    .optional({ nullable: true })
    .custom((v) => v === null || typeof v === 'boolean')
    .withMessage(`${field} doit être booléen ou null`);

const optionalFields = [
  body('type').optional().isIn(['blacklist', 'favori']),
  body('nom_gerant').optional({ nullable: true }).isString().trim(),
  body('telephone').optional({ nullable: true }).isString().trim(),
  nullableBool('fumee_interdite'),
  nullableBool('confetti_interdit'),
  nullableBool('acces_difficile'),
  nullableBool('proprio_relou'),
  nullableBool('sono_imposee'),
  body('db_limite')
    .optional({ nullable: true })
    .isInt({ min: 0 })
    .withMessage('db_limite doit être un entier positif'),
  body('commentaire').optional({ nullable: true }).isString(),
  body('heure_fermeture').optional({ nullable: true }).isString().trim(),
  body('date_dernier_evenement')
    .optional({ nullable: true })
    .isISO8601()
    .toDate()
    .withMessage('date_dernier_evenement invalide'),
  body('capacite_assis').optional({ nullable: true }).isInt({ min: 0 }),
  body('capacite_debout').optional({ nullable: true }).isInt({ min: 0 }),
  body('surface_m2').optional({ nullable: true }).isInt({ min: 0 }),
  body('email').optional({ nullable: true }).isString().trim(),
  body('site_web').optional({ nullable: true }).isString().trim(),
  body('details')
    .optional({ nullable: true })
    .custom((v) => {
      if (v === null) return true;
      parseLieuDetails(v);
      return true;
    })
    .withMessage('details invalide'),
  body('latitude').optional({ nullable: true }).isFloat({ min: -90, max: 90 }),
  body('longitude').optional({ nullable: true }).isFloat({ min: -180, max: 180 }),
  body('google_place_id').optional({ nullable: true }).isString().trim(),
  body('google_maps_url').optional({ nullable: true }).isString().trim(),
];

export const lieuCreateRules = [
  body('nom').trim().notEmpty().withMessage('nom est obligatoire'),
  body('adresse').trim().notEmpty().withMessage('adresse est obligatoire'),
  ...optionalFields,
];

export const lieuUpdateRules = [
  body('nom').optional().trim().notEmpty(),
  body('adresse').optional().trim().notEmpty(),
  ...optionalFields,
];

export function validateLieu(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
}
