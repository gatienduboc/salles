<script setup>
import { ref } from 'vue';
import { api } from '../api/client.js';
import LieuMap from './LieuMap.vue';

const emit = defineEmits(['selected', 'manual']);

const mode = ref('search');
const query = ref('');
const urlInput = ref('');
const suggestions = ref([]);
const loading = ref(false);
const hint = ref('');
const open = ref(false);
const preview = ref(null);
const urlError = ref('');

let debounceTimer;

function emitPlace(place) {
  preview.value = place;
  emit('selected', { ...place });
}

function onSearchInput() {
  urlError.value = '';
  clearTimeout(debounceTimer);
  const q = query.value.trim();
  if (q.length < 3) {
    suggestions.value = [];
    open.value = false;
    hint.value = q.length ? 'Encore un caractère…' : 'Ex. domaine du château de Varengeville';
    return;
  }
  hint.value = '';
  debounceTimer = setTimeout(async () => {
    loading.value = true;
    try {
      const data = await api(`/lieux/place-search?q=${encodeURIComponent(q)}`);
      suggestions.value = data.suggestions || [];
      open.value = suggestions.value.length > 0;
      if (!suggestions.value.length) {
        hint.value = data.error || 'Aucun lieu trouvé — essayez la saisie manuelle.';
      }
    } catch (e) {
      hint.value = e.message;
      suggestions.value = [];
    } finally {
      loading.value = false;
    }
  }, 400);
}

function pick(item) {
  query.value = item.nom || item.name;
  suggestions.value = [];
  open.value = false;
  emitPlace(item);
}

async function importUrl() {
  urlError.value = '';
  const url = urlInput.value.trim();
  if (!url) return;
  loading.value = true;
  try {
    const data = await api('/lieux/place-from-url', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
    query.value = data.place.nom;
    emitPlace(data.place);
  } catch (e) {
    urlError.value = e.message;
  } finally {
    loading.value = false;
  }
}

function useManual() {
  mode.value = 'manual';
  emit('manual');
}

function useSearch() {
  mode.value = 'search';
}
</script>

<template>
  <div class="lieu-place-search">
    <div class="place-search-tabs">
      <button type="button" :class="['tab', mode === 'search' && 'active']" @click="useSearch">
        Rechercher
      </button>
      <button type="button" class="tab" @click="useManual">Saisie manuelle</button>
    </div>

    <template v-if="mode === 'search'">
      <label for="place-query">Nom ou adresse du lieu</label>
      <input
        id="place-query"
        v-model="query"
        type="search"
        class="adresse-input"
        placeholder="Ex. domaine du château de Varengeville"
        autocomplete="off"
        @input="onSearchInput"
      />
      <p v-if="loading" class="adresse-hint">Recherche Google Maps…</p>
      <p v-else-if="hint" class="adresse-hint">{{ hint }}</p>

      <ul v-if="open && suggestions.length" class="adresse-suggest-list" role="listbox">
        <li
          v-for="(s, i) in suggestions"
          :key="`${s.google_place_id}-${i}`"
          role="option"
          class="adresse-suggest-item"
          @mousedown.prevent="pick(s)"
        >
          <span class="adresse-suggest-label">{{ s.nom }}</span>
          <span class="adresse-suggest-full">{{ s.adresse }}</span>
        </li>
      </ul>

      <div class="place-url-import">
        <label for="place-url">Ou coller un lien Google Maps</label>
        <div class="place-url-row">
          <input id="place-url" v-model="urlInput" type="url" placeholder="https://www.google.com/maps/…" />
          <button type="button" class="btn secondary" :disabled="loading" @click="importUrl">
            Importer
          </button>
        </div>
        <p v-if="urlError" class="field-error">{{ urlError }}</p>
      </div>
    </template>

    <template v-else>
      <p class="adresse-form-note">
        Passez à l’étape suivante pour saisir le nom et l’adresse du lieu (autocomplétion OSM).
      </p>
    </template>

    <div v-if="preview?.latitude != null" class="place-preview card">
      <p><strong>{{ preview.nom }}</strong></p>
      <p class="place-preview-addr">{{ preview.adresse }}</p>
      <div class="map-wrap place-preview-map">
        <LieuMap
          :lieux="[
            {
              id: 0,
              nom: preview.nom,
              latitude: preview.latitude,
              longitude: preview.longitude,
              type: 'favori',
            },
          ]"
        />
      </div>
      <a
        v-if="preview.google_maps_url"
        :href="preview.google_maps_url"
        target="_blank"
        rel="noopener noreferrer"
        class="place-preview-link"
      >
        Voir sur Google Maps
      </a>
    </div>
  </div>
</template>
