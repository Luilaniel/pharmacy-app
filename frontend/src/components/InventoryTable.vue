<template>
  <section>
    <div class="section-header">
      <h2>Наявні медикаменти</h2>
      <div class="filters">
        <select v-model="selectedCategory" class="search-input" style="width: auto; margin-right: 10px;">
          <option value="">Усі категорії</option>
          <option v-for="cat in categories" :key="cat" :value="cat">{{ cat }}</option>
        </select>
        <input type="text" v-model="searchQuery" placeholder="Пошук ліків..." class="search-input">
      </div>
    </div>

    <table class="data-table">
      <thead>
      <tr>
        <th>Назва</th>
        <th>Виробник</th>
        <th>Категорія</th>
        <th>Ціна</th>
        <th>Кількість</th>
      </tr>
      </thead>
      <tbody>
      <tr v-for="item in filteredInventory" :key="item.drug_id">
        <td><strong>{{ item.name }}</strong></td>
        <td>{{ item.manufacturer }}</td>
        <td>{{ item.category }}</td>
        <td>{{ item.price }} грн</td>
        <td>{{ item.quantity }} шт</td>
      </tr>
      </tbody>
    </table>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';

const props = defineProps(['inventory']);

const searchQuery = ref('');
const selectedCategory = ref('');

const categories = computed(() => {
  return [...new Set(props.inventory.map(i => i.category))];
});

const filteredInventory = computed(() => {
  return props.inventory.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.value.toLowerCase());
    const matchesCat = selectedCategory.value === '' || item.category === selectedCategory.value;
    return matchesSearch && matchesCat;
  });
});
</script>

