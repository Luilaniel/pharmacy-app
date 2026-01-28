const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'pharmacy',
    password: '0112',
    port: 5432,
});

// === СКЛАД ===
app.get('/api/stock', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT
                d.drug_id,
                d.name,
                d.manufacturer,
                g.name AS category,
                COALESCE(s.quantity, 0) AS quantity,
                COALESCE(s.selling_price, 0) AS price
            FROM drugs d
                     JOIN drug_groups g ON d.group_id = g.group_id
                     LEFT JOIN stock s ON d.drug_id = s.drug_id
            ORDER BY d.name
        `);
        res.json(result.rows);
    } catch (e) {
        res.status(500).json(e.message);
    }
});

// === ПРАЦІВНИКИ ===
app.get('/api/employees', async (req, res) => {
    const result = await pool.query(
        'SELECT employee_id, full_name FROM employees'
    );
    res.json(result.rows);
});

// === ПОСТАЧАЛЬНИКИ ===
app.get('/api/suppliers', async (req, res) => {
    const result = await pool.query(
        'SELECT supplier_id, company_name, contact_person, phone, address FROM suppliers ORDER BY company_name'
    );
    res.json(result.rows);
});

// Додавання нового постачальника
app.post('/api/suppliers', async (req, res) => {
    const { company_name, contact_person, phone, address } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO suppliers (company_name, contact_person, phone, address) VALUES ($1, $2, $3, $4) RETURNING *',
            [company_name, contact_person, phone, address]
        );
        res.json(result.rows[0]);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Видалення постачальника
app.delete('/api/suppliers/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await pool.query('DELETE FROM suppliers WHERE supplier_id = $1', [id]);
        res.json({ success: true });
    } catch (e) {
        res.status(500).json({ error: "Неможливо видалити постачальника, оскільки з ним пов'язані поставки" });
    }
});

// Отримання всіх клієнтів
app.get('/api/customers', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM customers ORDER BY full_name');
        res.json(result.rows);
    } catch (e) { res.status(500).json(e.message); }
});

// Отримання списку всіх препаратів для випадаючого списку
app.get('/api/drugs', async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT drug_id, name, manufacturer
            FROM drugs
            ORDER BY name
        `);
        res.json(result.rows);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Додавання нового клієнта
app.post('/api/customers', async (req, res) => {
    const { full_name, discount_card } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO customers (full_name, discount_card, bonus_points) VALUES ($1, $2, 0) RETURNING *',
            [full_name, discount_card]
        );
        res.json(result.rows[0]);
    } catch (e) { res.status(500).json(e.message); }
});

// === ПОСТАВКИ ===
app.post('/api/deliveries', async (req, res) => {
    const { supplier_id, drug_id, quantity, purchase_price, selling_price, expiry_date } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        // Перевірка чи прийшли дані
        if (!supplier_id || !drug_id) {
            throw new Error("Постачальник або препарат не обрані");
        }
        // 1. Додаємо в таблицю поставок
        await client.query(
            `INSERT INTO deliveries (supplier_id, drug_id, delivery_date, quantity, purchase_price) 
             VALUES ($1, $2, NOW(), $3, $4)`,
            [supplier_id, drug_id, quantity, purchase_price]
        );
        // 2. Оновлюємо склад
        const upsertStockQuery = `
            INSERT INTO stock (drug_id, quantity, purchase_price, selling_price, expiry_date)
            VALUES ($1, $2, $3, $4, $5)
            ON CONFLICT (drug_id)
                DO UPDATE SET
                              quantity = stock.quantity + EXCLUDED.quantity,
                              purchase_price = EXCLUDED.purchase_price,
                              selling_price = EXCLUDED.selling_price,
                              expiry_date = EXCLUDED.expiry_date;
        `;
        await client.query(upsertStockQuery, [drug_id, quantity, purchase_price, selling_price, expiry_date]);
        await client.query('COMMIT');
        res.json({ success: true });
    } catch (e) {
        await client.query('ROLLBACK');
        console.error("ПОМИЛКА БАЗИ ДАНИХ:", e.message); // Це з'явиться в терміналі
        res.status(500).send(e.message);
    } finally {
        client.release();
    }
});

// Додавання нового препарату в загальний довідник
app.post('/api/drugs', async (req, res) => {
    const { name, manufacturer, group_id } = req.body;
    try {
        const result = await pool.query(
            'INSERT INTO drugs (name, manufacturer, group_id) VALUES ($1, $2, $3) RETURNING *',
            [name, manufacturer, group_id || 1] // 1 - за замовчуванням (Анальгетики)
        );
        res.json(result.rows[0]);
    } catch (e) {
        res.status(500).json(e.message);
    }
});

// === ПРОДАЖ ===
app.post('/api/sales', async (req, res) => {
    const { employee_id, customer_id, items, total_amount } = req.body;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Створюємо запис про продаж
        const saleRes = await client.query(
            'INSERT INTO sales (employee_id, customer_id, sale_date) VALUES ($1, $2, NOW()) RETURNING sale_id',
            [employee_id, customer_id]

        );
        const saleId = saleRes.rows[0].sale_id;

        // 2. Оновлюємо склад та деталі продажу
        for (const item of items) {
            await client.query(
                'INSERT INTO sale_details (sale_id, drug_id, quantity, unit_price) VALUES ($1, $2, $3, $4)',
                [saleId, item.drug_id, item.quantity, item.price]
            );
            await client.query('UPDATE stock SET quantity = quantity - $1 WHERE drug_id = $2', [item.quantity, item.drug_id]);
        }

        // 3. НОВЕ: Нарахування бонусів (5% від суми)
        if (customer_id) {
            const earnedBonuses = Math.floor(total_amount * 0.05);
            await client.query(
                'UPDATE customers SET bonus_points = bonus_points + $1 WHERE customer_id = $2',
                [earnedBonuses, customer_id]
            );
        }

        await client.query('COMMIT');
        res.json({ ok: true });
    } catch (e) {
        await client.query('ROLLBACK');
        res.status(500).json(e.message);
    } finally {
        client.release();
    }
});

app.listen(3000, () => {
    console.log('API: http://localhost:3000');
});