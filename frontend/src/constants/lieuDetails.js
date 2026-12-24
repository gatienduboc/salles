/** Libellés UI — alignés sur backend/src/schemas/lieuDetails.js */

export const PHOTO_CATEGORY_LABELS = {
  general: 'Général',
  tableau_electrique: 'Tableau électrique',
  cuisine: 'Cuisine',
  salle: 'Salle',
  exterieur: 'Extérieur',
  acces: 'Accès',
};

export const LIEU_DETAIL_SECTIONS = [
  {
    id: 'general',
    title: 'Général & devis',
    fields: [
      { key: 'tarif_indicatif', type: 'text', label: 'Tarif indicatif' },
      { key: 'caution_indicative', type: 'text', label: 'Caution indicative' },
      { key: 'horaires_livraison', type: 'text', label: 'Horaires livraison / démontage' },
      { key: 'commentaire', type: 'textarea', label: 'Notes' },
    ],
  },
  {
    id: 'son',
    title: 'DJ & sonorisation',
    fields: [
      { key: 'prise_elec_interieur', type: 'tristate', label: 'Prises électriques intérieur' },
      { key: 'prise_elec_exterieur', type: 'tristate', label: 'Prises électriques extérieur' },
      { key: 'zones_sonoriser', type: 'zones', label: 'Zones à sonoriser' },
      { key: 'sonorisation_incluse', type: 'tristate', label: 'Sonorisation fournie sur place' },
      { key: 'regisseur_obligatoire', type: 'tristate', label: 'Régisseur / technicien obligatoire' },
      { key: 'limiteur_present', type: 'tristate', label: 'Limiteur de son présent' },
      { key: 'acces_regie', type: 'tristate', label: 'Accès régie / cabine' },
      { key: 'podium_demontable', type: 'tristate', label: 'Podium / scène démontable' },
      { key: 'commentaire', type: 'textarea', label: 'Notes DJ' },
    ],
  },
  {
    id: 'cuisine',
    title: 'Traiteur & cuisine',
    fields: [
      { key: 'equipee', type: 'tristate', label: 'Cuisine équipée' },
      { key: 'office_traiteur', type: 'tristate', label: 'Office traiteur' },
      { key: 'rechauffe_seul', type: 'tristate', label: 'Réchauffe uniquement' },
      { key: 'frigo', type: 'tristate', label: 'Frigo' },
      { key: 'congelateur', type: 'tristate', label: 'Congélateur' },
      { key: 'lave_vaisselle', type: 'tristate', label: 'Lave-vaisselle' },
      { key: 'four', type: 'tristate', label: 'Four' },
      { key: 'plaques', type: 'tristate', label: 'Plaques de cuisson' },
      { key: 'gaz_autorise', type: 'tristate', label: 'Gaz autorisé' },
      { key: 'barbecue_autorise', type: 'tristate', label: 'Barbecue / méchoui autorisé' },
      { key: 'vaisselle_incluse', type: 'tristate', label: 'Vaisselle incluse' },
      { key: 'acces_livraison', type: 'tristate', label: 'Accès livraison (camion)' },
      { key: 'commentaire', type: 'textarea', label: 'Notes traiteur' },
    ],
  },
  {
    id: 'electricite',
    title: 'Électricité',
    fields: [
      { key: 'tableau_accessible', type: 'tristate', label: 'Tableau électrique accessible' },
      { key: 'puissance_disponible', type: 'text', label: 'Puissance / disjoncteur (texte)' },
      { key: 'eclairage_scenique', type: 'tristate', label: 'Éclairage scénique inclus' },
      { key: 'groupe_electrogene', type: 'tristate', label: 'Groupe électrogène / onduleur' },
      { key: 'commentaire', type: 'textarea', label: 'Notes électricien' },
    ],
  },
  {
    id: 'espaces',
    title: 'Espaces & accès',
    fields: [
      { key: 'terrasse', type: 'tristate', label: 'Terrasse' },
      { key: 'jardin', type: 'tristate', label: 'Jardin / extérieur' },
      { key: 'parking', type: 'tristate', label: 'Parking' },
      { key: 'pmr', type: 'tristate', label: 'Accès PMR' },
      { key: 'monte_charge', type: 'tristate', label: 'Monte-charge' },
      { key: 'stockage_materiel', type: 'tristate', label: 'Stockage matériel' },
      { key: 'commentaire', type: 'textarea', label: 'Notes accès' },
    ],
  },
  {
    id: 'materiel',
    title: 'Matériel & technique',
    fields: [
      { key: 'tables_incluses', type: 'tristate', label: 'Tables incluses' },
      { key: 'chaises_count', type: 'number', label: 'Nombre de chaises' },
      { key: 'vaisselle_incluse', type: 'tristate', label: 'Vaisselle (location)' },
      { key: 'wifi', type: 'tristate', label: 'Wi‑Fi' },
      { key: 'videoprojecteur', type: 'tristate', label: 'Vidéoprojecteur' },
      { key: 'piste_danse', type: 'tristate', label: 'Piste de danse' },
      { key: 'commentaire', type: 'textarea', label: 'Notes' },
    ],
  },
  {
    id: 'reglement',
    title: 'Règlement',
    fields: [
      { key: 'artifice_interdit', type: 'tristate', label: 'Artifice interdit' },
      { key: 'deco_clous_interdit', type: 'tristate', label: 'Déco (clous / vissage) interdite' },
      { key: 'animaux_interdits', type: 'tristate', label: 'Animaux interdits' },
      { key: 'nettoyage_requis', type: 'tristate', label: 'Nettoyage / état des lieux requis' },
      { key: 'commentaire', type: 'textarea', label: 'Notes règlement' },
    ],
  },
];

export const ZONE_SONORISER_OPTIONS = [
  { value: 'interieur', label: 'Intérieur' },
  { value: 'exterieur', label: 'Extérieur' },
  { value: 'chapiteau', label: 'Chapiteau' },
];

export function emptyDetails() {
  const d = {};
  for (const s of LIEU_DETAIL_SECTIONS) {
    d[s.id] = {};
    for (const f of s.fields) {
      if (f.type === 'tristate') d[s.id][f.key] = null;
      else if (f.type === 'zones') d[s.id][f.key] = [];
      else if (f.type === 'number') d[s.id][f.key] = null;
      else d[s.id][f.key] = '';
    }
  }
  return d;
}

export function mergeDetailsFromApi(apiDetails) {
  const base = emptyDetails();
  if (!apiDetails) return base;
  for (const s of LIEU_DETAIL_SECTIONS) {
    if (apiDetails[s.id]) {
      base[s.id] = { ...base[s.id], ...apiDetails[s.id] };
    }
  }
  return base;
}

export function sectionHasContent(sectionId, details) {
  const section = details?.[sectionId];
  if (!section) return false;
  return Object.entries(section).some(([k, v]) => {
    if (k === 'commentaire') return String(v).trim().length > 0;
    if (k === 'zones_sonoriser') return Array.isArray(v) && v.length > 0;
    if (k === 'chaises_count') return v != null && v !== '';
    if (typeof v === 'string') return v.trim().length > 0;
    return v === true || v === false;
  });
}

export function detailsHasAnyContent(details) {
  if (!details) return false;
  return LIEU_DETAIL_SECTIONS.some((s) => sectionHasContent(s.id, details));
}
