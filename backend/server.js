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

// ЦЕЙ ШЛЯХ МАЄ ЗБІГАТИСЯ З ФРОНТЕНДОМ
app.get('/api/stock', async (req, res) => {
    console.log("Запит на отримання складу отримано");
    try {
        const result = await pool.query(`
            SELECT d.drug_id, d.name, g.name as category,
                   COALESCE(s.quantity, 0) as quantity,
                   COALESCE(s.selling_price, 0) as selling_price,
                   s.expiry_date
            FROM drugs d
                     JOIN drug_groups g ON d.group_id = g.group_id
                     LEFT JOIN stock s ON d.drug_id = s.drug_id
            ORDER BY d.name
        `);
        res.json(result.rows);
    } catch (err) {
        console.error("Помилка БД:", err.message);
        res.status(500).json(err.message);
    }
});

app.listen(3000, () => console.log('Сервер: http://localhost:3000'));