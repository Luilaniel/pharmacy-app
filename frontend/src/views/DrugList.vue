<template>
  <div>
    <h2>📦 Наявність ліків в аптеці</h2>
    <table border="1" width="100%">
      <thead>
      <tr>
        <th>Назва</th>
        <th>Категорія</th>
        <th>Ціна (грн)</th>
        <th>Кількість</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="drug in drugs" :key="drug.drug_id">
        <td>{{ drug.name }}</td>
        <td>{{ drug.category }}</td>
        <td>{{ drug.selling_price }}</td>
        <td :style="{ color: drug.quantity < 10 ? 'red' : 'black' }">
          {{ drug.quantity }}
        </td>
      </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const drugs = ref([]);

onMounted(async () => {
  const res = await axios.get('/drugs');
  drugs.value = res.data;
});
</script>