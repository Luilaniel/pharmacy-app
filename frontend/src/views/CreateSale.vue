<template>
  <div>
    <h2>🛒 Оформлення нового чека</h2>
    <form @submit.prevent="submitSale">
      <label>Оберіть препарат:</label>
      <select v-model="form.drug_id">
        <option v-for="d in drugs" :key="d.drug_id" :value="d.drug_id">
          {{ d.name }} ({{ d.selling_price }} грн)
        </option>
      </select>

      <label>Кількість:</label>
      <input type="number" v-model="form.quantity" min="1" />

      <button type="button" @click="addToCart">Додати до кошика</button>

      <div v-if="cart.length > 0">
        <h3>Товари в чеку:</h3>
        <ul>
          <li v-for="(item, idx) in cart" :key="idx">
            {{ item.name }} x {{ item.quantity }} = {{ item.quantity * item.price }} грн
          </li>
        </ul>
        <button type="submit">✅ Підтвердити продаж</button>
      </div>
    </form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

const drugs = ref([]);
const cart = ref([]);
const form = ref({ drug_id: null, quantity: 1 });

onMounted(async () => {
  const res = await axios.get('http://localhost:3000/api/drugs');
  drugs.value = res.data;
});

const addToCart = () => {
  const drug = drugs.value.find(d => d.drug_id === form.value.drug_id);
  cart.value.push({
    drug_id: drug.drug_id,
    name: drug.name,
    quantity: form.value.quantity,
    price: drug.selling_price
  });
};

const submitSale = async () => {
  await axios.post('http://localhost:3000/api/sales', {
    employee_id: 1, // Тимчасово статично
    customer_id: null,
    items: cart.value
  });
  alert('Продаж успішно проведено!');
  cart.value = [];
};
</script>