<template>
  <section class="delivery-container card">
    <h2>🚚 Нова поставка</h2>
    <div class="delivery-form">
      <div class="form-group">
        <label>Постачальник:</label>
        <select v-model="form.supplier_id" class="search-input">
          <option v-for="s in suppliers" :key="s.supplier_id" :value="s.supplier_id">{{ s.company_name }}</option>
        </select>
      </div>
      <div class="form-group">
        <label>Препарат:</label>
        <select v-model="form.drug_id" class="search-input">
          <option v-for="d in drugs" :key="d.drug_id" :value="d.drug_id">{{ d.name }}</option>
        </select>
      </div>
      <div class="form-row">
        <div><label>Кількість:</label><input type="number" v-model.number="form.quantity" class="search-input"></div>
        <div><label>Закупівля:</label><input type="number" v-model.number="form.purchase_price" class="search-input"></div>
        <div><label>Продаж:</label><input type="number" v-model.number="form.selling_price" class="search-input"></div>
      </div>
      <div class="form-group" style="margin-top:10px;">
        <label>Термін придатності:</label>
        <input type="date" v-model="form.expiry_date" class="search-input" style="width:100%">
      </div>
      <button @click="submitDelivery" class="btn-checkout" style="margin-top:20px">Прийняти товар</button>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
const props = defineProps(['suppliers', 'drugs']);
const emit = defineEmits(['refresh-data']);
const form = ref({ supplier_id: null, drug_id: null, quantity: 0, purchase_price: 0, selling_price: 0, expiry_date: '' });

const submitDelivery = async () => {
  try {
    await axios.post('http://localhost:3000/api/deliveries', form.value);
    alert("Успішно оновлено склад!");
    emit('refresh-data');
    form.value = { supplier_id: null, drug_id: null, quantity: 0, purchase_price: 0, selling_price: 0, expiry_date: '' };
  } catch (e) { alert("Помилка!"); }
};
</script>