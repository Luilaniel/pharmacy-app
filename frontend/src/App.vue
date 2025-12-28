<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';

// Імпорт компонентів
import InventoryTable from './components/InventoryTable.vue';
import PosSystem from './components/PosSystem.vue';
import SupplierList from './components/SupplierList.vue';
import DeliveryForm from './components/DeliveryForm.vue'; // 1. Виправлено імпорт

const currentTab = ref('stock');
const inventory = ref([]);
const employees = ref([]);
const suppliers = ref([]);
const customers = ref([]);
const drugs = ref([]);
const loading = ref(true);

// Отримання стану складу
const fetchInventory = async () => {
  const res = await axios.get('http://localhost:3000/api/stock');
  inventory.value = res.data;
};

// Отримання довідників
const fetchDirectories = async () => {
  try {
    const [empRes, supRes, custRes, drugRes] = await Promise.all([
      axios.get('http://localhost:3000/api/employees').catch(() => ({ data: [] })),
      axios.get('http://localhost:3000/api/suppliers').catch(() => ({ data: [] })),
      axios.get('http://localhost:3000/api/customers').catch(() => ({ data: [] })),
      axios.get('http://localhost:3000/api/drugs').catch(() => ({ data: [] })) // 2. Додано сюди
    ]);

    employees.value = empRes.data;
    suppliers.value = supRes.data;
    customers.value = custRes.data;
    drugs.value = drugRes.data;

  } catch (err) {
    console.error("Критична помилка завантаження:", err);
  }
};

// Обробка завершення продажу
const handleSale = async (saleData) => {
  try {
    await axios.post('http://localhost:3000/api/sales', saleData);
    alert("Продаж успішно завершено!");
    // Оновлюємо все, щоб бачити нові залишки та бонуси
    await Promise.all([fetchInventory(), fetchDirectories()]);
  } catch (err) {
    alert("Помилка продажу!");
  }
};

// Обробка завершення поставки
const handleDeliveryUpdate = async () => {
  // Після поставки важливо оновити склад, щоб змінилася кількість
  await fetchInventory();
  console.log("Склад оновлено після поставки");
};

onMounted(async () => {
  try {
    await Promise.all([fetchInventory(), fetchDirectories()]);
  } finally {
    loading.value = false;
  }
});
</script>



<template>

  <div class="app-container">

    <header>

      <div class="logo">🏥 Pharmacy Management System</div>

      <nav>

        <button @click="currentTab = 'stock'" :class="{ active: currentTab === 'stock' }">📦 Склад</button>

        <button @click="currentTab = 'sales'" :class="{ active: currentTab === 'sales' }">🛒 Каса</button>
        <button @click="currentTab = 'delivery'" :class="{ active: currentTab === 'delivery' }">🚚 Поставка</button>
        <button @click="currentTab = 'suppliers'" :class="{ active: currentTab === 'suppliers' }">🚚 Постачальники</button>

      </nav>

    </header>



    <main v-if="!loading">

      <InventoryTable v-if="currentTab === 'stock'" :inventory="inventory" />



      <PosSystem

          v-if="currentTab === 'sales'"

          :inventory="inventory"

          :employees="employees"

          :customers="customers"

          @sale-complete="handleSale"

          @refresh-customers="fetchDirectories"

      />

      <DeliveryForm
          v-if="currentTab === 'delivery'"
          :suppliers="suppliers"
          :drugs="drugs"
          @refresh-data="fetchInventory"
          @refresh-directories="fetchDirectories"
      />

      <SupplierList v-if="currentTab === 'suppliers'" :suppliers="suppliers" />

    </main>

    <div v-else class="status">Завантаження...</div>

  </div>

</template>



<style>

/* Стилізація */

:root { --main: #2ecc71; --dark: #2c3e50; --gray: #f4f7f6; }

body { margin: 0; font-family: 'Segoe UI', sans-serif; background: var(--gray); }

header { background: var(--dark); color: white; padding: 1rem 5%; display: flex; justify-content: space-between; align-items: center; }

nav button { background: none; border: 1px solid white; color: white; padding: 8px 15px; margin-left: 10px; cursor: pointer; border-radius: 4px; }

nav button.active { background: var(--main); border-color: var(--main); }



main { padding: 2rem 5%; }

.data-table { width: 100%; border-collapse: collapse; background: white; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }

.data-table th, .data-table td { padding: 15px; text-align: left; border-bottom: 1px solid #eee; }

.data-table th { background: #f8f9fa; font-weight: 600; }



.status-ok { color: #27ae60; background: #eafaf1; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; }

.status-low { color: #e74c3c; background: #fdedec; padding: 4px 8px; border-radius: 4px; font-size: 0.8rem; }



.pos-grid { display: grid; grid-template-columns: 1fr 350px; gap: 30px; }

.drugs-list { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 15px; }

.drug-card { background: white; padding: 15px; border-radius: 8px; cursor: pointer; border: 1px solid transparent; transition: 0.2s; }

.drug-card:hover { border-color: var(--main); transform: translateY(-2px); }

.drug-card.disabled { opacity: 0.5; cursor: not-allowed; }



.cart-panel { background: white; padding: 20px; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }

.cart-item { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; font-size: 0.9rem; }

.total { font-size: 1.2rem; font-weight: bold; margin-top: 20px; text-align: right; border-top: 2px solid #eee; padding-top: 10px; }

.btn-checkout { width: 100%; background: var(--main); color: white; border: none; padding: 12px; border-radius: 6px; font-weight: bold; cursor: pointer; margin-top: 15px; }

.search-input { padding: 8px; border-radius: 4px; border: 1px solid #ddd; width: 250px; }

.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }



span {margin: 0 5px;}



/* Стилі залишаються такими ж, додаємо лише для нового вибору */

.pos-header-info { margin-bottom: 20px; background: white; padding: 15px; border-radius: 8px; border: 1px solid #ddd; }

.filters { display: flex; align-items: center; }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 20px; }

/* ... (решта стилів з вашого попереднього коду) */

</style>