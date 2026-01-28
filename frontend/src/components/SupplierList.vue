<template>
  <section class="suppliers-container">
    <div class="section-header">
      <h2>🚚 Наші постачальники</h2>
      <button @click="showAddForm = !showAddForm" class="btn-add">
        {{ showAddForm ? '❌ Скасувати' : '➕ Додати постачальника' }}
      </button>
    </div>

    <div v-if="showAddForm" class="add-form-card">
      <h3>Новий постачальник</h3>
      <div class="form-grid">
        <input v-model="newSupplier.company_name" placeholder="Назва компанії" class="search-input">
        <input v-model="newSupplier.contact_person" placeholder="Контактна особа" class="search-input">
        <input v-model="newSupplier.phone" placeholder="Телефон" class="search-input">
        <input v-model="newSupplier.address" placeholder="Адреса" class="search-input">
      </div>
      <button @click="addSupplier" class="btn-submit btn-save" style="margin-top: 15px;">Зберегти</button>
    </div>

    <div class="grid">
      <div v-for="s in suppliers" :key="s.supplier_id" class="drug-card supplier-card">
        <div class="supplier-info">
          <h3>{{ s.company_name }}</h3>
          <p>👤 {{ s.contact_person || 'Не вказано' }}</p>
          <p>📞 {{ s.phone }}</p>
          <small>📍 {{ s.address || 'Адреса відсутня' }}</small>
        </div>
        <button @click="deleteSupplier(s.supplier_id)" class="btn-delete" title="Видалити">🗑️</button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';

const props = defineProps(['suppliers']);
const emit = defineEmits(['refresh-directories']);

const showAddForm = ref(false);
const newSupplier = ref({
  company_name: '',
  contact_person: '',
  phone: '',
  address: ''
});

const addSupplier = async () => {
  if (!newSupplier.value.company_name || !newSupplier.value.phone) {
    return alert("Назва та телефон обов'язкові!");
  }
  try {
    await axios.post('http://localhost:3000/api/suppliers', newSupplier.value);
    alert("Постачальника додано!");
    newSupplier.value = { company_name: '', contact_person: '', phone: '', address: '' };
    showAddForm.value = false;
    emit('refresh-directories');
  } catch (e) {
    alert("Помилка при додаванні");
  }
};

const deleteSupplier = async (id) => {
  if (!confirm("Ви впевнені, що хочете видалити цього постачальника?")) return;
  try {
    await axios.delete(`http://localhost:3000/api/suppliers/${id}`);
    emit('refresh-directories');
  } catch (e) {
    alert(e.response?.data?.error || "Помилка видалення");
  }
};
</script>

<style scoped>

/* Контейнер */
.suppliers-container {
  max-width: 1000px;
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
  color: #2c3e50;
  margin: 0;
}

/* Картка форми додавання (як у DeliveryForm) */
.add-form-card {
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

.add-form-card h3 {
  margin: 0 0 20px 0;
  color: #2980b9;
  font-size: 1.2rem;
}

/* Сітка для карток постачальників */
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

/* Картка постачальника */
.supplier-card {
  background: white;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
  border: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  transition: transform 0.2s, box-shadow 0.2s;
}

.supplier-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.08);
}

.supplier-info h3 {
  margin: 0 0 10px 0;
  color: #2c3e50;
  font-size: 1.1rem;
}

.supplier-info p {
  margin: 5px 0;
  font-size: 0.9rem;
  color: #555;
  display: flex;
  align-items: center;
  gap: 8px;
}

.supplier-info small {
  display: block;
  margin-top: 10px;
  color: #7f8c8d;
  font-style: italic;
}

/* Поля вводу */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.search-input {
  padding: 12px;
  border: 1px solid #dcdfe6;
  border-radius: 6px;
  font-size: 0.95rem;
  background-color: #fff;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.2s;
}

.search-input:focus {
  outline: none;
  border-color: #3498db;
}

/* Кнопки */
.btn-add {
  background: #3498db;
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-add:hover {
  background: #2c3e50;
}

.btn-submit {
  width: 100%;
  background: #2ecc71;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-submit:hover {
  background: #27ae60;
}

.btn-delete {
  background: #fdf2f2;
  border: none;
  border-radius: 6px;
  padding: 8px;
  font-size: 1.1rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
}

.btn-delete:hover {
  background: #fde2e2;
  transform: scale(1.1);
}

/* Адаптивність */
@media (max-width: 600px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>