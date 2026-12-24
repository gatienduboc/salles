import { describe, it, expect } from 'vitest';
import { parseGoogleMapsUrl } from '../../src/utils/parseGoogleMapsUrl.js';

describe('parseGoogleMapsUrl', () => {
  it('extrait query_place_id', () => {
    const r = parseGoogleMapsUrl(
      'https://www.google.com/maps/search/?api=1&query=Salle&query_place_id=ChIJabc123'
    );
    expect(r.placeId).toBe('ChIJabc123');
  });

  it('extrait cid', () => {
    const r = parseGoogleMapsUrl('https://maps.google.com/?cid=123456789');
    expect(r.cid).toBe('123456789');
  });

  it('extrait place_id depuis q=place_id:', () => {
    const r = parseGoogleMapsUrl(
      'https://www.google.com/maps?q=place_id:ChIJfromQ'
    );
    expect(r.placeId).toBe('ChIJfromQ');
  });

  it('extrait textQuery depuis le chemin /place/', () => {
    const r = parseGoogleMapsUrl(
      'https://www.google.com/maps/place/Salle+des+f%C3%AAtes/@48.25,7.40,17z'
    );
    expect(r.textQuery).toBe('Salle des fêtes');
    expect(r.placeId).toBeUndefined();
  });

  it('extrait coords depuis @ sans segment /place/', () => {
    const r = parseGoogleMapsUrl('https://www.google.com/maps/@48.25,7.40,17z');
    expect(r.latitude).toBeCloseTo(48.25);
    expect(r.longitude).toBeCloseTo(7.4);
  });

  it('rejette les liens raccourcis', () => {
    const r = parseGoogleMapsUrl('https://maps.app.goo.gl/abc');
    expect(r.error).toMatch(/raccourci/i);
  });

  it('rejette URL vide', () => {
    expect(parseGoogleMapsUrl('').error).toBe('URL vide');
  });
});
