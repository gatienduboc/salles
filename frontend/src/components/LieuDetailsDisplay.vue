<script setup>
import {
  LIEU_DETAIL_SECTIONS,
  ZONE_SONORISER_OPTIONS,
  sectionHasContent,
} from '../constants/lieuDetails.js';

const props = defineProps({
  details: { type: Object, default: () => ({}) },
});

function fmtTri(v) {
  if (v === true) return 'Oui';
  if (v === false) return 'Non';
  return null;
}

function zoneLabels(values) {
  if (!values?.length) return null;
  return values
    .map((v) => ZONE_SONORISER_OPTIONS.find((z) => z.value === v)?.label || v)
    .join(', ');
}
</script>

<template>
  <div v-if="details" class="lieu-details-display">
    <section
      v-for="sec in LIEU_DETAIL_SECTIONS"
      v-show="sectionHasContent(sec.id, details)"
      :key="sec.id"
      class="details-display-section card"
    >
      <h3>{{ sec.title }}</h3>
      <dl>
        <template v-for="field in sec.fields" :key="field.key">
          <template v-if="field.type === 'tristate' && fmtTri(details[sec.id][field.key])">
            <dt>{{ field.label }}</dt>
            <dd>{{ fmtTri(details[sec.id][field.key]) }}</dd>
          </template>
          <template v-else-if="field.type === 'zones' && zoneLabels(details[sec.id][field.key])">
            <dt>{{ field.label }}</dt>
            <dd>{{ zoneLabels(details[sec.id][field.key]) }}</dd>
          </template>
          <template
            v-else-if="
              field.type === 'number' &&
              details[sec.id][field.key] != null &&
              details[sec.id][field.key] !== ''
            "
          >
            <dt>{{ field.label }}</dt>
            <dd>{{ details[sec.id][field.key] }}</dd>
          </template>
          <template
            v-else-if="
              (field.type === 'text' || field.type === 'textarea') &&
              String(details[sec.id][field.key] || '').trim()
            "
          >
            <dt>{{ field.label }}</dt>
            <dd>{{ details[sec.id][field.key] }}</dd>
          </template>
        </template>
      </dl>
    </section>
  </div>
</template>
