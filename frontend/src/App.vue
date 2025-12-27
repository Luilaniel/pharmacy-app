<template>
  <div class="app-container">
    <header>
      <div class="logo">🏥 Pharmacy Management System</div>
      <nav>
        <button @click="currentTab = 'stock'" :class="{ active: currentTab === 'stock' }">📦 Склад</button>
        <button @click="currentTab = 'sales'" :class="{ active: currentTab === 'sales' }">🛒 Каса</button>
      </nav>
    </header>

    <main>
      <section v-if="currentTab === 'stock'">
        <div class="section-header">
          <h2>Наявні медикаменти</h2>
          <input type="text" v-model="searchQuery" placeholder="Пошук ліків..." class="search-input">
        </div>

        <div v-if="loading" class="status">Завантаження даних...</div>
        <div v-else-if="error" class="error">{{ error }}</div>

        <table v-else class="data-table">
          <thead>
          <tr>
            <th>Назва</th>
            <th>Категорія</th>
            <th>Ціна</th>
            <th>Кількість</th>
            <th>Статус</th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="item in filteredInventory" :key="item.drug_id">
            <td><strong>{{ item.name }}</strong></td>
            <td>{{ item.category }}</td>
            <td>{{ item.price }} грн</td>
            <td>{{ item.quantity }} шт</td>
            <td>
                <span :class="item.quantity > 0 ? 'status-ok' : 'status-low'">
                  {{ item.quantity > 0 ? 'В наявності' : 'Відсутньо' }}
                </span>
            </td>
          </tr>
          </tbody>
        </table>
      </section>

      <section v-if="currentTab === 'sales'" class="pos-container">
        <div class="pos-grid">
          <div class="drugs-selection">
            <h3>Оберіть товар</h3>
            <div class="drugs-list">
              <div v-for="d in inventory" :key="d.drug_id"
                   class="drug-card" @click="addToCart(d)"
                   :class="{ disabled: d.quantity <= 0 }">
                <h4>{{ d.name }}</h4>
                <p>{{ d.price }} грн</p>
                <small>Залишок: {{ d.quantity }}</small>
              </div>
            </div>
          </div>

          <div class="cart-panel">
            <h3>Поточний чек</h3>
            <div v-if="cart.length === 0" class="empty-cart">Кошик порожній</div>
            <div v-else>
              <div v-for="(item, index) in cart" :key="index" class="cart-item">
                <span>{{ item.name }}</span>
                <div class="qty-controls">
                  <button @click="item.quantity > 1 ? item.quantity-- : cart.splice(index, 1)">-</button>
                  <span>{{ item.quantity }}</span>
                  <button @click="item.quantity < item.stock_qty ? item.quantity++ : null">+</button>
                </div>
                <span>{{ item.price * item.quantity }} грн</span>
              </div>
              <div class="total">Разом: {{ totalSum }} грн</div>
              <button class="btn-checkout" @click="submitSale">Оформити продаж</button>
            </div>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import axios from 'axios';

const currentTab = ref('stock');
const inventory = ref([]);
const cart = ref([]);
const searchQuery = ref('');
const loading = ref(true);
const error = ref(null);

const loadData = async () => {
  loading.value = true;
  try {
    const res = await axios.get('http://localhost:3000/api/stock');
    inventory.value = res.data;
  } catch (err) {
    error.value = "Не вдалося завантажити дані зі складу.";
  } finally {
    loading.value = false;
  }
};

onMounted(loadData);

const filteredInventory = computed(() => {
  return inventory.value.filter(item =>
      item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

const addToCart = (drug) => {
  if (drug.quantity <= 0) return;
  const existing = cart.value.find(c => c.drug_id === drug.drug_id);
  if (existing) {
    if (existing.quantity < drug.quantity) existing.quantity++;
  } else {
    cart.value.push({ ...drug, quantity: 1, stock_qty: drug.quantity });
  }
};

const totalSum = computed(() => cart.value.reduce((s, i) => s + (i.price * i.quantity), 0));

const submitSale = async () => {
  try {
    await axios.post('http://localhost:3000/api/sales', {
      employee_id: 1,
      items: cart.value.map(i => ({ drug_id: i.drug_id, quantity: i.quantity, price: i.price }))
    });
    alert("Продаж успішно завершено!");
    cart.value = [];
    loadData();
  } catch (err) {
    alert("Помилка при оформленні продажу");
  }
};
</script>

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
</style>