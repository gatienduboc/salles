import { describe, it, expect, vi } from 'vitest';
import { searchPlaces, resolvePlaceFromGoogleUrl } from '../../src/services/googleGeocoding.js';

describe('searchPlaces', () => {
  it('retourne des suggestions depuis Text Search', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'OK',
        results: [
          {
            place_id: 'ChIJ1',
            name: 'Château Test',
            formatted_address: '1 rue Test, France',
            geometry: { location: { lat: 49.1, lng: 1.2 } },
          },
        ],
      }),
    });

    const r = await searchPlaces('château test', {
      apiKey: 'key',
      fetchFn,
    });

    expect(r.suggestions).toHaveLength(1);
    expect(r.suggestions[0].nom).toBe('Château Test');
    expect(r.suggestions[0].google_place_id).toBe('ChIJ1');
    expect(r.suggestions[0].latitude).toBeCloseTo(49.1);
  });

  it('sans clé API', async () => {
    const r = await searchPlaces('test', { apiKey: '' });
    expect(r.error).toMatch(/GOOGLE_MAPS_API_KEY/);
    expect(r.suggestions).toEqual([]);
  });
});

describe('resolvePlaceFromGoogleUrl', () => {
  it('résout query_place_id via Place Details', async () => {
    const fetchFn = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'OK',
        result: {
          place_id: 'ChIJresolved',
          name: 'Lieu URL',
          formatted_address: '2 rue URL',
          geometry: { location: { lat: 48, lng: 7 } },
          url: 'https://maps.google.com/?cid=1',
        },
      }),
    });

    const r = await resolvePlaceFromGoogleUrl(
      'https://www.google.com/maps/search/?api=1&query=Lieu&query_place_id=ChIJresolved',
      { apiKey: 'key', fetchFn }
    );

    expect(r.place.nom).toBe('Lieu URL');
    expect(r.place.google_place_id).toBe('ChIJresolved');
    expect(r.place.latitude).toBe(48);
  });

  it('retourne erreur pour URL invalide', async () => {
    const r = await resolvePlaceFromGoogleUrl('pas une url', { apiKey: 'key' });
    expect(r.error).toBe('URL invalide');
  });
});
