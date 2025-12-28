<template>
  <section>
    <h2>Наші постачальники</h2>
    <div class="grid">
      <div v-for="s in suppliers" :key="s.supplier_id" class="drug-card">
        <h3>{{ s.company_name }}</h3>
        <p>📞 {{ s.phone }}</p>
      </div>
    </div>
  </section>
</template>

<script setup>
defineProps(['suppliers']);
</script>