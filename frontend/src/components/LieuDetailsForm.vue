<script setup>
import TriStateBool from './TriStateBool.vue';
import {
  LIEU_DETAIL_SECTIONS,
  ZONE_SONORISER_OPTIONS,
} from '../constants/lieuDetails.js';

const details = defineModel({ type: Object, required: true });

function toggleZone(sectionId, zone) {
  const arr = details.value[sectionId].zones_sonoriser || [];
  const i = arr.indexOf(zone);
  if (i >= 0) arr.splice(i, 1);
  else arr.push(zone);
  details.value[sectionId].zones_sonoriser = [...arr];
}

</script>

<template>
  <div class="lieu-details-form">
    <p class="field-hint">Tous les champs sont optionnels. « — » = inconnu.</p>

    <details
      v-for="section in LIEU_DETAIL_SECTIONS"
      :key="section.id"
      class="details-section"
      open
    >
      <summary>{{ section.title }}</summary>
      <div class="details-section-body">
        <template v-for="field in section.fields" :key="field.key">
          <TriStateBool
            v-if="field.type === 'tristate'"
            v-model="details[section.id][field.key]"
            :label="field.label"
          />

          <div v-else-if="field.type === 'zones'" class="zones-field">
            <span class="zones-label">{{ field.label }}</span>
            <div class="zones-chips">
              <label
                v-for="z in ZONE_SONORISER_OPTIONS"
                :key="z.value"
                class="zone-chip"
              >
                <input
                  type="checkbox"
                  :checked="details[section.id].zones_sonoriser?.includes(z.value)"
                  @change="toggleZone(section.id, z.value)"
                />
                {{ z.label }}
              </label>
            </div>
          </div>

          <template v-else-if="field.type === 'number'">
            <label>{{ field.label }}</label>
            <input
              v-model.number="details[section.id][field.key]"
              type="number"
              min="0"
              placeholder="—"
            />
          </template>

          <template v-else-if="field.type === 'textarea'">
            <label>{{ field.label }}</label>
            <textarea v-model="details[section.id][field.key]" rows="2" />
          </template>

          <template v-else>
            <label>{{ field.label }}</label>
            <input v-model="details[section.id][field.key]" type="text" />
          </template>
        </template>
      </div>
    </details>
  </div>
</template>
