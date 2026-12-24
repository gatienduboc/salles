/** Schéma des détails optionnels par métier (JSON `lieux.details`). */

export const PHOTO_CATEGORIES = [
  'general',
  'tableau_electrique',
  'cuisine',
  'salle',
  'exterieur',
  'acces',
];

export const ZONE_SONORISER = ['interieur', 'exterieur', 'chapiteau'];

const tri = () => null;

export const DEFAULT_LIEU_DETAILS = {
  son: {
    prise_elec_interieur: tri(),
    prise_elec_exterieur: tri(),
    zones_sonoriser: [],
    sonorisation_incluse: tri(),
    regisseur_obligatoire: tri(),
    limiteur_present: tri(),
    acces_regie: tri(),
    podium_demontable: tri(),
    commentaire: '',
  },
  cuisine: {
    equipee: tri(),
    office_traiteur: tri(),
    rechauffe_seul: tri(),
    frigo: tri(),
    congelateur: tri(),
    lave_vaisselle: tri(),
    four: tri(),
    plaques: tri(),
    gaz_autorise: tri(),
    barbecue_autorise: tri(),
    vaisselle_incluse: tri(),
    acces_livraison: tri(),
    commentaire: '',
  },
  electricite: {
    tableau_accessible: tri(),
    puissance_disponible: '',
    eclairage_scenique: tri(),
    groupe_electrogene: tri(),
    commentaire: '',
  },
  espaces: {
    terrasse: tri(),
    jardin: tri(),
    parking: tri(),
    pmr: tri(),
    monte_charge: tri(),
    stockage_materiel: tri(),
    commentaire: '',
  },
  materiel: {
    tables_incluses: tri(),
    chaises_count: null,
    vaisselle_incluse: tri(),
    wifi: tri(),
    videoprojecteur: tri(),
    piste_danse: tri(),
    commentaire: '',
  },
  reglement: {
    artifice_interdit: tri(),
    deco_clous_interdit: tri(),
    animaux_interdits: tri(),
    nettoyage_requis: tri(),
    commentaire: '',
  },
  general: {
    tarif_indicatif: '',
    caution_indicative: '',
    horaires_livraison: '',
    commentaire: '',
  },
};

function isTriState(v) {
  return v === null || v === true || v === false;
}

function mergeSection(defaults, input) {
  if (!input || typeof input !== 'object') return { ...defaults };
  const out = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (input[key] === undefined) continue;
    if (key === 'commentaire' || key === 'puissance_disponible' || key.startsWith('tarif') || key.startsWith('caution') || key.startsWith('horaires')) {
      out[key] = typeof input[key] === 'string' ? input[key] : String(input[key] ?? '');
      continue;
    }
    if (key === 'zones_sonoriser') {
      out[key] = Array.isArray(input[key])
        ? input[key].filter((z) => ZONE_SONORISER.includes(z))
        : [];
      continue;
    }
    if (key === 'chaises_count') {
      const n = parseInt(input[key], 10);
      out[key] = Number.isFinite(n) && n >= 0 ? n : null;
      continue;
    }
    if (isTriState(input[key])) out[key] = input[key];
  }
  return out;
}

export function parseLieuDetails(raw) {
  if (raw == null || raw === '') return null;
  let obj = raw;
  if (typeof raw === 'string') {
    try {
      obj = JSON.parse(raw);
    } catch {
      throw new Error('details : JSON invalide');
    }
  }
  if (typeof obj !== 'object' || Array.isArray(obj)) {
    throw new Error('details : objet attendu');
  }

  const details = {};
  for (const section of Object.keys(DEFAULT_LIEU_DETAILS)) {
    details[section] = mergeSection(DEFAULT_LIEU_DETAILS[section], obj[section]);
  }
  return details;
}

export function detailsHasContent(details) {
  if (!details) return false;
  for (const section of Object.values(details)) {
    for (const [k, v] of Object.entries(section)) {
      if (k === 'commentaire' && String(v).trim()) return true;
      if (k === 'zones_sonoriser' && v?.length) return true;
      if (k === 'chaises_count' && v != null) return true;
      if (typeof v === 'string' && v.trim() && !k.endsWith('commentaire')) return true;
      if (v === true || v === false) return true;
    }
  }
  return false;
}
