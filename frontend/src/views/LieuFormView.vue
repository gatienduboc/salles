<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '../stores/auth.js';
import LieuFormWizard from './LieuFormWizard.vue';

const route = useRoute();
const auth = useAuthStore();

const isEdit = computed(() => route.name === 'lieu-edit');
const lieuId = computed(() => route.params.id);
</script>

<template>
  <h1>{{ isEdit ? 'Modifier' : 'Nouveau' }} lieu</h1>
  <p v-if="!isEdit && auth.user?.pseudo" class="lieu-meta">
    Cette fiche sera associée au compte <strong>{{ auth.user.pseudo }}</strong>.
  </p>
  <LieuFormWizard :is-edit="isEdit" :lieu-id="lieuId" />
</template>
