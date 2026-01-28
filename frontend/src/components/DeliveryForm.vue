<template>
  <section class="delivery-container">
    <div class="section-header">
      <h2>🚚 Оприбуткування товару</h2>
      <button @click="showNewDrugForm = !showNewDrugForm" class="btn-secondary">
        {{ showNewDrugForm ? '❌ Скасувати' : '➕ Новий препарат у довідник' }}
      </button>
    </div>

    <div v-if="showNewDrugForm" class="quick-add-box">
      <h4>Реєстрація нового препарату в базі</h4>
      <div class="form-grid">
        <input v-model="newDrug.name" placeholder="Назва (напр. Аспірин)" class="search-input">
        <input v-model="newDrug.manufacturer" placeholder="Виробник" class="search-input">
        <button @click="addNewDrugToDirectory" class="btn-save">Додати в довідник</button>
      </div>
    </div>

    <div class="delivery-card">
      <div class="delivery-form">
        <div class="form-grid">
          <div class="form-group">
            <label>Постачальник</label>
            <select v-model="form.supplier_id" class="search-input full-width">
              <option :value="null" disabled>-- Оберіть постачальника --</option>
              <option v-for="s in suppliers" :key="s.supplier_id" :value="s.supplier_id">{{ s.company_name }}</option>
            </select>
          </div>

          <div class="form-group">
            <label>Препарат (з довідника)</label>
            <select v-model="form.drug_id" class="search-input full-width">
              <option :value="null" disabled>-- Оберіть препарат --</option>
              <option v-for="d in drugs" :key="d.drug_id" :value="d.drug_id">{{ d.name }}</option>
            </select>
          </div>
        </div>

        <div class="form-grid triple">
          <div class="form-group">
            <label>Кількість</label>
            <input type="number" v-model.number="form.quantity" class="search-input full-width">
          </div>
          <div class="form-group">
            <label>Ціна закупівлі</label>
            <input type="number" v-model.number="form.purchase_price" class="search-input full-width">
          </div>
          <div class="form-group">
            <label>Ціна продажу</label>
            <input type="number" v-model.number="form.selling_price" class="search-input full-width">
          </div>
        </div>

        <div class="form-group">
          <label>Термін придатності</label>
          <input type="date" v-model="form.expiry_date" class="search-input full-width">
        </div>

        <button @click="submitDelivery" class="btn-submit" :disabled="!isFormValid">
          ✅ Прийняти на склад
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';

const props = defineProps(['suppliers', 'drugs']);
const emit = defineEmits(['refresh-data', 'refresh-directories']);

const showNewDrugForm = ref(false);
const newDrug = ref({ name: '', manufacturer: '' });
const form = ref({
  supplier_id: null, drug_id: null, quantity: null,
  purchase_price: null, selling_price: null, expiry_date: ''
});

const isFormValid = computed(() => {
  return form.value.supplier_id && form.value.drug_id && form.value.quantity > 0 && form.value.expiry_date;
});

// Додавання нової назви в таблицю drugs
const addNewDrugToDirectory = async () => {
  if (!newDrug.value.name) return alert("Введіть назву!");
  try {
    await axios.post('http://localhost:3000/api/drugs', newDrug.value);
    alert("Препарат додано в довідник!");
    newDrug.value = { name: '', manufacturer: '' };
    showNewDrugForm.value = false;
    emit('refresh-directories'); // Просимо App.vue оновити список drugs
  } catch (e) {
    alert("Помилка додавання");
  }
};

const submitDelivery = async () => {
  try {
    await axios.post('http://localhost:3000/api/deliveries', form.value);
    alert("Склад оновлено!");
    form.value = { supplier_id: null, drug_id: null, quantity: null, purchase_price: null, selling_price: null, expiry_date: '' };
    emit('refresh-data');
  } catch (err) { alert("Помилка поставки"); }
};
</script>

<style scoped>
/* Контейнер секції */
.delivery-container {
  max-width: 900px;
  margin: 0 auto;
}

/* Заголовок секції */
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.section-header h2 {
  color: #2c3e50; /* Темно-синій як у SupplierList */
  margin: 0;
}

/* Картка основної форми */
.delivery-card {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05); /* Легка тінь як у списку */
  border: 1px solid #eee;
}

/* Форма швидкого додавання ліків */
.quick-add-box {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  border: 1px solid #eee;
  margin-bottom: 30px;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.quick-add-box h4 {
  margin: 0 0 15px 0;
  color: #2980b9; /* Насичений синій для акценту */
  font-size: 1.1rem;
}

/* Сітка для полів */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-grid.triple {
  grid-template-columns: 1fr 1fr 1fr;
}

/* Групування лейбла та інпуту */
.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #555;
  font-size: 0.9rem;
}

/* Стилі інпутів та селектів */
.search-input {
  padding: 12px;
  border: 1px solid #dcdfe6; /* Світло-сіра рамка */
  border-radius: 6px;
  font-size: 0.95rem;
  transition: border-color 0.2s, box-shadow 0.2s;
  background-color: #fff;
}

.search-input:focus {
  outline: none;
  border-color: #3498db; /* Синій фокус */
  box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
}

.full-width {
  width: 100%;
  box-sizing: border-box;
}

/* Кнопки */
.btn-submit {
  width: 100%;
  background: #2ecc71; /* Зелений колір як у SupplierList */
  color: white;
  border: none;
  padding: 15px;
  border-radius: 8px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s, transform 0.1s;
  margin-top: 10px;
}

.btn-submit:hover:not(:disabled) {
  background: #27ae60; /* Темніший зелений при наведенні */
}

.btn-submit:active:not(:disabled) {
  transform: scale(0.99);
}

.btn-submit:disabled {
  background: #bdc3c7; /* Сірий для неактивного стану */
  cursor: not-allowed;
}

.btn-secondary {
  background: #3498db;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-secondary:hover {
  background: #2c3e50;
}

.btn-save {
  width: 200%;
  background: #2ecc71;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-save:hover {
  background: #27ae60;
}
</style>