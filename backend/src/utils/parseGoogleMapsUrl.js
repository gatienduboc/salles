/** Extrait place_id, cid ou coordonnées d’une URL Google Maps. */
export function parseGoogleMapsUrl(input) {
  const raw = String(input || '').trim();
  if (!raw) return { error: 'URL vide' };

  let url;
  try {
    url = new URL(raw);
  } catch {
    return { error: 'URL invalide' };
  }

  const host = url.hostname.replace(/^www\./, '');
  if (!host.includes('google.') && !host.includes('goo.gl') && !host.includes('maps.app')) {
    return { error: 'Ce lien ne semble pas être une URL Google Maps' };
  }

  if (host.includes('goo.gl') || host.includes('maps.app')) {
    return {
      error:
        'Lien raccourci non supporté — ouvrez la fiche dans Google Maps et copiez l’URL complète',
    };
  }

  const placeIdParam = url.searchParams.get('query_place_id');
  if (placeIdParam) {
    return { placeId: placeIdParam };
  }

  const q = url.searchParams.get('q');
  if (q?.startsWith('place_id:')) {
    return { placeId: q.slice('place_id:'.length) };
  }

  const cid = url.searchParams.get('cid');
  if (cid) {
    return { cid };
  }

  const pathMatch = url.pathname.match(/\/place\/([^/]+)/);
  if (pathMatch) {
    const decoded = decodeURIComponent(pathMatch[1].replace(/\+/g, ' '));
    return { textQuery: decoded };
  }

  const atMatch = raw.match(/@(-?\d+\.?\d*),(-?\d+\.?\d*)/);
  if (atMatch) {
    return {
      latitude: Number(atMatch[1]),
      longitude: Number(atMatch[2]),
      textQuery: pathMatch ? decodeURIComponent(pathMatch[1]) : null,
    };
  }

  const placeIdInPath = raw.match(/!1s(ChI[\w-]+)/);
  if (placeIdInPath) {
    return { placeId: placeIdInPath[1] };
  }

  return { error: 'Impossible d’extraire le lieu depuis cette URL' };
}
