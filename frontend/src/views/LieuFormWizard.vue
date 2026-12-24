<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '../api/client.js';
import { useAuthStore } from '../stores/auth.js';
import TriStateBool from '../components/TriStateBool.vue';
import AdresseAutocomplete from '../components/AdresseAutocomplete.vue';
import LieuPlaceSearch from '../components/LieuPlaceSearch.vue';
import LieuDetailsForm from '../components/LieuDetailsForm.vue';
import { LIEU_TYPES } from '../constants/lieuTypes.js';
import { emptyDetails, mergeDetailsFromApi } from '../constants/lieuDetails.js';

const props = defineProps({
  isEdit: { type: Boolean, default: false },
  lieuId: { type: [String, Number], default: null },
});

const auth = useAuthStore();
const router = useRouter();

const step = ref(1);
const manualAddress = ref(false);
const placeDraft = ref(null);
const error = ref('');

const form = ref({
  nom: '',
  adresse: '',
  type: 'blacklist',
  commentaire: '',
  nom_gerant: '',
  telephone: '',
  email: '',
  site_web: '',
  capacite_assis: null,
  capacite_debout: null,
  surface_m2: null,
  fumee_interdite: null,
  confetti_interdit: null,
  db_limite: null,
  acces_difficile: null,
  proprio_relou: null,
  heure_fermeture: '',
  sono_imposee: null,
  date_dernier_evenement: '',
});

const details = ref(emptyDetails());

const steps = [
  { n: 1, label: 'Trouver' },
  { n: 2, label: 'Essentiel' },
  { n: 3, label: 'Détails' },
];

const canNextStep1 = computed(() => !!placeDraft.value || manualAddress.value || props.isEdit);

onMounted(async () => {
  if (!props.isEdit || !props.lieuId) return;
  step.value = 2;
  const lieu = await api(`/lieux/${props.lieuId}`);
  Object.assign(form.value, {
    nom: lieu.nom,
    adresse: lieu.adresse,
    type: lieu.type,
    commentaire: lieu.commentaire || '',
    nom_gerant: lieu.nom_gerant || '',
    telephone: lieu.telephone || '',
    email: lieu.email || '',
    site_web: lieu.site_web || '',
    capacite_assis: lieu.capacite_assis,
    capacite_debout: lieu.capacite_debout,
    surface_m2: lieu.surface_m2,
    fumee_interdite: lieu.fumee_interdite ?? null,
    confetti_interdit: lieu.confetti_interdit ?? null,
    db_limite: lieu.db_limite ?? null,
    acces_difficile: lieu.acces_difficile ?? null,
    proprio_relou: lieu.proprio_relou ?? null,
    heure_fermeture: lieu.heure_fermeture || '',
    sono_imposee: lieu.sono_imposee ?? null,
    date_dernier_evenement: lieu.date_dernier_evenement
      ? String(lieu.date_dernier_evenement).slice(0, 10)
      : '',
  });
  details.value = mergeDetailsFromApi(lieu.details);
  placeDraft.value = {
    nom: lieu.nom,
    adresse: lieu.adresse,
    latitude: lieu.latitude,
    longitude: lieu.longitude,
    google_place_id: lieu.google_place_id,
    google_maps_url: lieu.google_maps_url,
    ville: lieu.ville,
    code_postal: lieu.code_postal,
  };
});

function onPlaceSelected(place) {
  manualAddress.value = false;
  placeDraft.value = place;
  form.value.nom = place.nom || place.name || '';
  form.value.adresse = place.adresse || '';
}

function onManual() {
  manualAddress.value = true;
  placeDraft.value = null;
}

function next() {
  if (step.value === 1 && !canNextStep1.value) return;
  if (step.value < 3) step.value += 1;
}

function prev() {
  if (step.value > 1) step.value -= 1;
}

function buildBody() {
  const body = { ...form.value, details: details.value };
  if (body.db_limite === '' || body.db_limite === null) body.db_limite = null;
  else body.db_limite = Number(body.db_limite);
  for (const k of ['capacite_assis', 'capacite_debout', 'surface_m2']) {
    if (body[k] === '' || body[k] == null) body[k] = null;
    else body[k] = Number(body[k]);
  }
  Object.keys(body).forEach((k) => {
    if (body[k] === '' && k !== 'details') delete body[k];
  });
  if (placeDraft.value) {
    const p = placeDraft.value;
    if (p.latitude != null) body.latitude = p.latitude;
    if (p.longitude != null) body.longitude = p.longitude;
    if (p.google_place_id) body.google_place_id = p.google_place_id;
    if (p.google_maps_url) body.google_maps_url = p.google_maps_url;
    if (p.ville) body.ville = p.ville;
    if (p.code_postal) body.code_postal = p.code_postal;
  }
  return body;
}

async function submit() {
  error.value = '';
  try {
    const body = buildBody();
    if (props.isEdit) {
      await api(`/lieux/${props.lieuId}`, { method: 'PUT', body: JSON.stringify(body) });
      router.push(`/lieux/${props.lieuId}`);
    } else {
      const created = await api('/lieux', { method: 'POST', body: JSON.stringify(body) });
      router.push(`/lieux/${created.id}`);
    }
  } catch (e) {
    error.value = e.message;
  }
}
</script>

<template>
  <div class="lieu-wizard">
    <nav class="wizard-steps" aria-label="Étapes">
      <span
        v-for="s in steps"
        :key="s.n"
        :class="['wizard-step', step === s.n && 'active', step > s.n && 'done']"
      >
        {{ s.n }}. {{ s.label }}
      </span>
    </nav>

    <p v-if="error" class="field-error">{{ error }}</p>

    <div v-show="step === 1" class="wizard-panel card">
      <h2>Où se trouve le lieu ?</h2>
      <p v-if="!isEdit" class="field-hint">
        Recherchez par nom (« domaine du château de Varengeville ») ou collez un lien Google Maps.
      </p>
      <LieuPlaceSearch
        v-if="!isEdit"
        @selected="onPlaceSelected"
        @manual="onManual"
      />
      <template v-else>
        <p class="field-hint">Le lieu est déjà géolocalisé. Passez à l’étape suivante pour modifier.</p>
      </template>
      <div class="wizard-nav">
        <button type="button" class="btn" :disabled="!canNextStep1 && !isEdit" @click="next">
          Suivant
        </button>
      </div>
    </div>

    <div v-show="step === 2" class="wizard-panel card">
      <h2>Informations essentielles</h2>

      <label>Nom *</label>
      <input v-model="form.nom" required />

      <label for="lieu-adresse-wiz">Adresse *</label>
      <AdresseAutocomplete id="lieu-adresse-wiz" v-model="form.adresse" required />

      <div class="form-row-3">
        <div>
          <label>Capacité assise</label>
          <input v-model.number="form.capacite_assis" type="number" min="0" placeholder="—" />
        </div>
        <div>
          <label>Capacité debout</label>
          <input v-model.number="form.capacite_debout" type="number" min="0" placeholder="—" />
        </div>
        <div>
          <label>Surface (m²)</label>
          <input v-model.number="form.surface_m2" type="number" min="0" placeholder="—" />
        </div>
      </div>

      <h3 class="form-section">Type de fiche</h3>
      <div class="type-radios">
        <label class="type-radio favori">
          <input v-model="form.type" type="radio" value="favori" />
          {{ LIEU_TYPES.favori.label }}
        </label>
        <label class="type-radio blacklist">
          <input v-model="form.type" type="radio" value="blacklist" />
          {{ LIEU_TYPES.blacklist.label }}
        </label>
      </div>

      <h3 class="form-section">Contact</h3>
      <label>Gérant</label>
      <input v-model="form.nom_gerant" />
      <label>Téléphone</label>
      <input v-model="form.telephone" type="tel" />
      <label>E-mail du lieu</label>
      <input v-model="form.email" type="email" />
      <label>Site web</label>
      <input v-model="form.site_web" type="url" placeholder="https://…" />

      <h3 class="form-section">Contraintes rapides</h3>
      <TriStateBool v-model="form.fumee_interdite" label="Fumée interdite" />
      <TriStateBool v-model="form.confetti_interdit" label="Confettis interdits" />
      <TriStateBool v-model="form.acces_difficile" label="Accès difficile" />
      <TriStateBool v-model="form.proprio_relou" label="Proprio difficile" />
      <TriStateBool v-model="form.sono_imposee" label="Sono imposée" />
      <label>Limite sonore (dB)</label>
      <input v-model.number="form.db_limite" type="number" min="0" placeholder="—" />
      <label>Heure de fermeture</label>
      <input v-model="form.heure_fermeture" placeholder="ex. 02:00" />
      <label>Dernier événement</label>
      <input v-model="form.date_dernier_evenement" type="date" />
      <label>Commentaire général</label>
      <textarea v-model="form.commentaire" rows="3" />

      <div class="wizard-nav">
        <button type="button" class="btn secondary" @click="prev">Précédent</button>
        <button type="button" class="btn" @click="next">Suivant</button>
      </div>
    </div>

    <div v-show="step === 3" class="wizard-panel card">
      <h2>Détails pour les prestataires</h2>
      <p class="field-hint">Ces infos aident DJ, traiteurs, électriciens… à préparer un devis.</p>
      <LieuDetailsForm v-model="details" />
      <div class="wizard-nav">
        <button type="button" class="btn secondary" @click="prev">Précédent</button>
        <button type="button" class="btn" @click="submit">Enregistrer la fiche</button>
      </div>
    </div>
  </div>
</template>
