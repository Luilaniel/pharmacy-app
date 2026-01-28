<template>
  <section class="pos-container">
    <div class="pos-header-info">
      <div style="display: flex; gap: 20px; align-items: center; flex-wrap: wrap;">
        <div>
          <label>Касир:</label>
          <select v-model="selectedEmployee" class="search-input" style="width: 200px; margin-left: 5px;">
            <option :value="null">-- Оберіть працівника --</option>
            <option v-for="emp in employees" :key="emp.employee_id" :value="emp.employee_id">
              {{ emp.full_name }}
            </option>
          </select>
        </div>

        <div>
          <label>Покупець:</label>
          <select v-model="selectedCustomer" class="search-input" style="width: 200px; margin-left: 5px;">
            <option :value="null">-- Анонімний покупець --</option>
            <option v-for="c in customers" :key="c.customer_id" :value="c">
              {{ c.full_name }} ({{ c.bonus_points }} б.)
            </option>
          </select>
          <button @click="showAddForm = !showAddForm" class="btn-mini" title="Додати нового клієнта">
            {{ showAddForm ? '❌' : '➕' }}
          </button>
        </div>
      </div>

      <div v-if="showAddForm" class="add-customer-box">
        <h4>Реєстрація клієнта</h4>
        <input v-model="newCust.full_name" placeholder="ПІБ клієнта" class="search-input">
        <input v-model="newCust.discount_card" placeholder="Номер картки (CARD-000)" class="search-input">
        <button @click="registerCustomer" class="btn-save">Зберегти</button>
      </div>
    </div>

    <div class="pos-grid">
      <div class="drugs-selection">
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
              <button @click="decreaseQty(index)">-</button>
              <span>{{ item.quantity }}</span>
              <button @click="increaseQty(index)">+</button>
            </div>
            <span>{{ (item.price * item.quantity).toFixed(2) }} грн</span>
          </div>

          <div v-if="selectedCustomer" class="bonus-preview">
            ✨ Бонуси за покупку: +{{ Math.floor(totalSum * 0.05) }} б.
          </div>

          <div class="total">Разом: {{ totalSum.toFixed(2) }} грн</div>

          <button class="btn-checkout" @click="onSale" :disabled="!selectedEmployee">
            Оформити продаж
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed } from 'vue';
import axios from 'axios';

const props = defineProps(['inventory', 'employees', 'customers']);
const emit = defineEmits(['sale-complete', 'refresh-customers']);

const cart = ref([]);
const selectedEmployee = ref(null);
const selectedCustomer = ref(null);
const showAddForm = ref(false);
const newCust = ref({ full_name: '', discount_card: '' });

// Функції кошика (addToCart, increaseQty, decreaseQty) мають бути тут
// (використовуйте ваші існуючі функції з минулого повідомлення)

const addToCart = (drug) => {
  if (drug.quantity <= 0) return alert("Товару немає в наявності!");
  const existing = cart.value.find(c => c.drug_id === drug.drug_id);
  if (existing) {
    if (existing.quantity < drug.quantity) existing.quantity++;
    else alert("Межа залишку!");
  } else {
    cart.value.push({ ...drug, quantity: 1, stock_qty: drug.quantity });
  }
};

const increaseQty = (index) => {
  const item = cart.value[index];
  if (item.quantity < item.stock_qty) item.quantity++;
};

const decreaseQty = (index) => {
  if (cart.value[index].quantity > 1) cart.value[index].quantity--;
  else cart.value.splice(index, 1);
};

const totalSum = computed(() => cart.value.reduce((acc, item) => acc + (item.price * item.quantity), 0));

const registerCustomer = async () => {
  if (!newCust.value.full_name) return alert("Введіть ім'я!");
  try {
    await axios.post('http://localhost:3000/api/customers', newCust.value);
    alert("Клієнта зареєстровано!");
    newCust.value = { full_name: '', discount_card: '' };
    showAddForm.value = false;
    emit('refresh-customers'); // Просимо App.vue оновити список
  } catch (e) {
    alert("Помилка реєстрації");
  }
};

const onSale = () => {
  const saleData = {
    employee_id: selectedEmployee.value,
    customer_id: selectedCustomer.value?.customer_id || null, // Передаємо ID клієнта або null
    items: cart.value.map(i => ({ drug_id: i.drug_id, quantity: i.quantity, price: i.price })),
    total_amount: totalSum.value // Додаємо суму для розрахунку бонусів на бекенді
  };
  emit('sale-complete', saleData);
  cart.value = [];
  selectedCustomer.value = null;
};
</script>

<style scoped>
.btn-mini { margin-left: 5px; padding: 5px 10px; background: #3498db; color: white; border: none; border-radius: 4px; cursor: pointer; }
.add-customer-box { margin-top: 15px; padding: 15px; border: 1px dashed #3498db; border-radius: 8px; display: flex; gap: 10px; align-items: center; }
.btn-save { background: #2ecc71;; color: white; border: none; padding: 8px 15px; border-radius: 4px; cursor: pointer; }
.btn-save:hover { background: #27ae60; }
.bonus-preview { color: #8e44ad; font-weight: bold; font-size: 0.85rem; margin-top: 10px; text-align: right; }
.qty-controls button { padding: 2px 8px; cursor: pointer; }
</style>